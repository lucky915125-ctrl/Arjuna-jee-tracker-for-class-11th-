// Arjuna AI – Gemini proxy (Supabase Edge Function, Deno)
// Key server par rehti hai: supabase secrets set GEMINI_API_KEY=....
// Optional: supabase secrets set GEMINI_MODELS=gemini-2.5-flash,gemini-2.5-flash-lite,gemini-2.0-flash

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });

const DEFAULT_MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash"];
const MODELS = (Deno.env.get("GEMINI_MODELS") || DEFAULT_MODELS.join(","))
  .split(",").map((s) => s.trim()).filter(Boolean);
const KEY = Deno.env.get("GEMINI_API_KEY") || "";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Fail = { ok: false; status: number; message: string; daily: boolean; retryAfter: number };
type Ok = { ok: true; text: string };
type Result = Ok | Fail;

// "Please retry in 14h57m25.7s" ya Retry-After header se seconds nikalo
function parseRetry(message: string, headers: Headers): number {
  const h = Number(headers.get("retry-after"));
  if (h > 0) return h;
  const m = message.match(/retry in (?:(\d+)h)?(?:(\d+)m)?([\d.]+)s/i);
  if (m) return (Number(m[1] || 0) * 3600) + (Number(m[2] || 0) * 60) + Math.ceil(Number(m[3]));
  return 0;
}

async function callModel(model: string, body: unknown): Promise<Result> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
      body: JSON.stringify(body),
    },
  );
  const data = await res.json().catch(() => ({}));
  if (res.ok) {
    const text = (data?.candidates?.[0]?.content?.parts || [])
      .map((p: { text?: string }) => p.text || "").join("").trim();
    return text
      ? { ok: true, text }
      : { ok: false, status: 502, message: "Khaali jawab aaya", daily: false, retryAfter: 0 };
  }
  const message: string = data?.error?.message || `HTTP ${res.status}`;
  return {
    ok: false,
    status: res.status,
    message,
    daily: /per ?day|perday/i.test(message),
    retryAfter: parseRetry(message, res.headers),
  };
}

// Transient (per-minute 429, 5xx) par chhota retry. Daily quota par retry bekaar hai, turant aage badho.
async function generate(model: string, body: unknown): Promise<Result> {
  let last: Result = { ok: false, status: 0, message: "unknown", daily: false, retryAfter: 0 };
  for (let attempt = 1; attempt <= 2; attempt++) {
    last = await callModel(model, body);
    if (last.ok) return last;
    const transient = (last.status === 429 && !last.daily) || last.status >= 500;
    if (!transient) return last;
    const waitS = last.retryAfter || 2 * attempt;
    if (waitS > 8) return last; // lamba wait: is model ko chhodo, agla model try karo
    if (attempt < 2) await sleep(waitS * 1000);
  }
  return last;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return json({ error: "Sirf POST" }, 405);
  if (!KEY) return json({ error: "GEMINI_API_KEY set nahi hai", kind: "config" }, 500);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "Bad JSON" }, 400); }

  const prompt = String(body.prompt || "").slice(0, 12000);
  if (!prompt) return json({ error: "Prompt khaali hai" }, 400);

  const parts: unknown[] = [{ text: prompt }];
  if (body.image_base64) {
    parts.unshift({ inline_data: { mime_type: body.mime || "image/jpeg", data: body.image_base64 } });
  }

  const system =
    "Tum Arjuna ho: JEE students ke liye Hinglish tutor. Jawab chhote, seedhe aur sahi rakho. " +
    "Prompt me jo current date/time aur student ka status diya ho, use hi sach maano. " +
    "Agar kisi cheez ka pakka pata nahi, to saaf bolo.";

  const base = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts }],
    generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
  };
  // Google Search sirf chat ke liye (current info). Doubt scanner ise nahi bhejta, quota bachta hai.
  const withSearch = body.search === true ? { ...base, tools: [{ google_search: {} }] } : null;

  let lastFail: Fail | null = null;
  for (const model of MODELS) {
    let r: Result = withSearch ? await generate(model, withSearch) : await generate(model, base);
    // Search wala request fail ho (tool/quota) to bina search ke ek baar aur
    if (!r.ok && withSearch && !(r as Fail).daily && (r as Fail).status !== 401 && (r as Fail).status !== 403) {
      r = await generate(model, base);
    }
    if (r.ok) return json({ text: r.text, model });
    lastFail = r;
    if (r.status === 401 || r.status === 403) break; // key galat ho to aage ka fallback bekaar hai
  }

  const f = lastFail as Fail | null;
  const kind = !f ? "busy" : f.daily ? "quota_daily" : f.status === 429 ? "quota" : "busy";
  return json({
    error: f ? f.message : "AI unavailable",
    kind,
    retryAfter: f ? f.retryAfter : 0,
    fallback: true,
  }, 503);
});
