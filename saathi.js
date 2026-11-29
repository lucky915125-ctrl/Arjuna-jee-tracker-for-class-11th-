(function(){
var d=document,h=d.documentElement;
try{sessionStorage.setItem('arjunaIntro','1');0}catch(e){}
function say(t,ms){var s=d.createElement('div');s.className='im-say';s.textContent=t;d.body.appendChild(s);
setTimeout(function(){s.classList.add('x');setTimeout(function(){s.remove()},600)},ms)}
function ai(){var w=d.getElementById('arjunaAIRobotWidget');if(!w||w.classList.contains('im-ai'))return;
w.classList.add('im-ai');w.innerHTML='<img src="arjuna-ai-fab.svg" alt="Arjuna AI">';0}
new MutationObserver(ai).observe(d.body,{childList:true});setTimeout(ai,800);
d.addEventListener('visibilitychange',function(){if(d.hidden)try{sessionStorage.setItem('imBye','1')}catch(e){}else if(sessionStorage.getItem('imBye')){sessionStorage.removeItem('imBye');say('Welcome back! Chalo padhai karein.',3000)}});
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
if(true)return;
var o=d.createElement('div');o.id='imIntro';
o.innerHTML='<button class="imskip" type="button">Skip</button><svg viewBox="0 0 300 420" role="img" aria-label="Iron Man suit opening"><defs><linearGradient id="ir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF85B8"/><stop offset="1" stop-color="#7a0c1a"/></linearGradient><linearGradient id="iy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset="1" stop-color="#B9801F"/></linearGradient><radialGradient id="ic"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#A596FF"/><stop offset="1" stop-color="#6d5fd6"/></radialGradient></defs>'+
'<path d="M70 250h160l30 170H40z" fill="#1a0d12"/><g class="rc"><circle cx="150" cy="292" r="30" fill="url(#ic)"/><circle cx="150" cy="292" r="30" fill="none" stroke="#FFC857" stroke-width="5"/></g>'+
'<path class="pl" d="M62 236h88v184H46z" fill="url(#ir)" stroke="#FFC857" stroke-width="3"/><path class="pr" d="M238 236h-88v184h104z" fill="url(#ir)" stroke="#FFC857" stroke-width="3"/>'+
'<ellipse class="sh1" cx="52" cy="244" rx="40" ry="28" fill="url(#iy)" stroke="#8E0F1C" stroke-width="3"/><ellipse class="sh2" cx="248" cy="244" rx="40" ry="28" fill="url(#iy)" stroke="#8E0F1C" stroke-width="3"/>'+
'<path d="M150 14c-44 0-68 30-68 74v58c0 30 26 58 68 72 42-14 68-42 68-72V88c0-44-24-74-68-74z" fill="url(#ir)" stroke="#FFC857" stroke-width="4"/><path d="M104 74h92l8 76c0 24-24 46-54 56-30-10-54-32-54-56z" fill="#10080b"/>'+
'<g class="fp"><path d="M100 70h100l8 80c0 26-26 48-58 58-32-10-58-32-58-58z" fill="url(#iy)" stroke="#8E0F1C" stroke-width="3"/><path class="ey" d="M110 114l34 10v14l-38-8zM190 114l-34 10v14l38-8z" fill="#EAFBFF" style="filter:drop-shadow(0 0 8px var(--cyan-glow))"/><path d="M134 176h32M136 188h28" stroke="#8E0F1C" stroke-width="4" stroke-linecap="round"/></g></svg><div class="imt">ARJUNA</div><div class="imh">Kahin bhi tap karo, interface khulega</div>';
d.body.appendChild(o);var rdy=false;setTimeout(function(){rdy=true},4000);
function open(){if(o.classList.contains('out'))return;o.classList.add('go');setTimeout(function(){o.classList.add('out')},450);setTimeout(function(){o.remove()},1300)}
o.addEventListener('click',function(e){if(rdy||e.target.className==='imskip')open()});
})();
(function(){var d=document;
function t12(s){return s.replace(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/,function(_,a,b,c,e){function f(h,m){h=+h;var x=h>=12?'PM':'AM';h=h%12||12;return h+':'+m+' '+x}return f(a,b)+' – '+f(c,e)})}
function tasks(){var c=d.getElementById('todoListContainer');if(!c)return;c.querySelectorAll('span,div').forEach(function(n){if(n.children.length===0&&/⏰/.test(n.textContent)&&!/AM|PM/.test(n.textContent))n.textContent='⏰ '+t12(n.textContent.replace('⏰','').trim())})}
function rank(){return;var c=d.getElementById('leaderboardListContainer');if(!c||!c.children.length||c.firstElementChild.classList.contains('im-row'))return;
var rows=[].slice.call(c.children).map(function(r){try{var nm=r.children[0].children[1].children[0].textContent,sb=r.children[0].children[1].children[1].textContent.replace(/🔥/g,'').trim();return{n:nm.replace(/[⭐\[\]]|YOU/g,'').trim(),me:/YOU/.test(nm),s:sb,x:r.children[1].textContent}}catch(e){return null}}).filter(Boolean);
var me=rows.findIndex(function(r){return r.me})+1||1,n=rows.length,lvEl=d.getElementById('leaderboardLevelVal'),lv=((lvEl&&lvEl.textContent.match(/\d+/))||[1])[0];
var days=7-new Date().getDay()||7,pos=n>1?(n-me)/(n-1)*100:50;
c.innerHTML=rows.map(function(r,i){return'<div class="im-row'+(r.me?' me':'')+(i==0?' t1':'')+'"><span class="rk">'+(i+1)+'</span><div class="nm">'+r.n.replace(/\s*\(.*\)\s*$/,'')+'<small>'+((r.n.match(/\((.*)\)/)||['',''])[1]?(r.n.match(/\((.*)\)/)[1])+' · ':'')+r.s+'</small></div><span class="xp">'+r.x+'</span></div>'}).join('');
var v=d.getElementById('view-leaderboard');if(v&&!d.getElementById('imRankHead')){var h=d.createElement('div');h.id='imRankHead';
h.innerHTML='<div class="lv"><div class="hex"><b>'+lv+'</b></div><div style="font-weight:800;font-size:15px;color:#FFC857;margin-top:8px">LEVEL '+lv+'</div></div><div class="z"><div style="color:var(--text-sub)">Leaderboard update hoga</div><div style="font-weight:800;font-size:18px">'+days+' DIN</div><div style="display:flex;justify-content:space-between;margin-top:12px;font-size:13px"><span style="color:#FF85B8">Demotion zone</span><span style="color:#FFC857">Safety zone</span></div><div class="bar"><i style="left:'+pos+'%"></i></div><div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-sub)"><span>'+n+'</span><span>Ranks</span><span>1</span></div><div style="margin-top:8px;color:var(--cyan-glow);font-weight:700;font-size:16px">Aapka rank: '+me+'</div></div>';v.insertBefore(h,v.firstChild)}}

})();
(function(){var d=document;
new MutationObserver(function(){var m=d.getElementById('arjunaAIChatModal');if(!m||m.dataset.im)return;m.dataset.im='1';
var ic=m.querySelector('.fa-robot');if(ic){var i=d.createElement('img');i.src='arjuna-ai-fab.svg';i.alt='';i.style.cssText='width:34px;height:34px;border-radius:50%;border:2px solid #A596FF;background:#0E0F12';ic.replaceWith(i)}
var box=d.getElementById('aiChatMessages');if(box){var f=d.createElement('div');f.style.cssText='display:flex;justify-content:center;padding:6px 0 2px;background:radial-gradient(60% 70% at 50% 45%,rgba(165,150,255,.28),transparent)';
f.innerHTML='<img src="arjuna-ai.svg" alt="Arjuna AI" style="height:170px;width:auto">';box.insertBefore(f,box.firstChild)}
}).observe(d.body,{childList:true});
})();
(function(){var d=document;
function sq(){d.querySelectorAll('.squad-card').forEach(function(c){var a=c.querySelector('.sq-art');if(!a||a.dataset.im)return;a.dataset.im='1';
var t=c.textContent,f=/Chem/i.test(t)?'ai-chem.svg':/Math/i.test(t)?'ai-math.svg':'ai-phy.svg';
a.innerHTML='<img src="'+f+'" alt="" style="height:130px;width:auto;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))">'})}
sq();setTimeout(sq,800);setTimeout(sq,2500);setTimeout(sq,6000);
})();
(function(){var d=document,q=0;
function hide(el,no){if(!el)return;var n=el.parentElement,i=0;while(n&&i<8&&parseFloat(getComputedStyle(n).borderTopLeftRadius)<12){n=n.parentElement;i++}if(n&&!(no&&n.querySelector('#'+no))&&!n.classList.contains('section-view'))n.classList.add('im-hide')}
function pct(el){var m=el&&el.textContent.match(/(\d+(?:\.\d+)?)\s*%/);return m?Math.min(100,+m[1]):0}
function head(id,view,html){var v=d.getElementById(view),h=d.getElementById(id);if(!v)return;if(!h){h=d.createElement('div');h.id=id;h.className='im-head';v.insertBefore(h,v.firstChild)}
if(h.dataset.k!==html){h.dataset.k=html;h.innerHTML=html}}
function upd(){q=0;
var pt=d.getElementById('todoProgressText');if(pt){hide(pt,'todoListContainer');var p=pct(pt),tc=d.getElementById('todoTaskCountText');
head('imPlanHead','view-todo','<div class="im-ring" style="--p:'+p+'"><span>'+Math.round(p)+'%</span></div><div><b>Aaj ka mission</b><div class="t">'+(tc?tc.textContent.trim():'')+'</div></div>')}
var bp=d.getElementById('backlogProgressText');if(bp){hide(bp,'backlogContainer');var n=0;try{n=JSON.parse(localStorage.getItem('arjunaHUD_backlog')||'[]').filter(function(b){return b.status==='pending'}).reduce(function(s,b){return s+(parseInt(b.count)||1)},0)}catch(e){}
var p2=pct(bp);head('imBacklogHead','view-backlog','<div class="big">'+n+'</div><div style="flex:1"><b>Item baaki</b><div class="bar"><i style="width:'+p2+'%"></i></div><div class="t">'+Math.round(p2)+'% clear</div></div>')}}
setInterval(upd,1500);upd();
})();
(function(){var d=document;
function J(k){try{return JSON.parse(localStorage.getItem(k)||'[]')||[]}catch(e){return[]}}
function ds(){var x=new Date();return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function t12(s){return String(s||'').replace(/(\d{1,2}):(\d{2})/g,function(_,h,m){h=+h;var x=h>=12?'PM':'AM';return(h%12||12)+':'+m+' '+x}).replace(' - ',' – ')}
function subOf(s){s=String(s||'').toUpperCase();return/PHY/.test(s)?'Physics':/CHEM/.test(s)?'Chemistry':/MATH/.test(s)?'Maths':''}
function plan(){var c=d.getElementById('todoListContainer');if(!c)return;var all=typeof window.getTodoList==='function'?window.getTodoList():J('arjunaHUD_todo'),today=ds(),sel=localStorage.getItem('arjuna_selected_date')||today;
var list=all.filter(function(t){return t.date===sel||!t.date||(sel===today&&t.date<today&&!(t.completed||t.done))});
if(!list.length){c.innerHTML='<div class="im-empty">Is din ka koi task nahi hai</div>';return}
c.innerHTML=list.map(function(t){var l=t.ldn||{},n=(l.l?1:0)+(l.d?1:0)+(l.n?1:0),dn=t.completed||t.done||n===3;
return'<div class="im-card'+(dn?' done':'')+'"><h4>'+esc(t.text)+'</h4><div class="im-chips"><span class="im-chip">'+esc(t.category||subOf(t.text)||'Task')+'</span>'+(t.time?'<span class="im-chip t">'+esc(t30(t.time))+'</span>':'')+'</div><div class="im-nodes">'+['l','d','n'].map(function(k){return'<button class="im-n'+(l[k]?' on':'')+'" data-tid="'+esc(t.id)+'" data-s="'+k+'">'+k.toUpperCase()+'</button>'}).join('')+'<em>'+(dn?'Mission complete':n?n+' of 3 steps':'Abhi shuru nahi')+'</em></div></div>'}).join('')}
function t30(x){return t12(x)}
function bl(){var cn=d.getElementById('backlogContainer'),sm=d.getElementById('backlogSummaryContainer');if(!cn)return;var all=J('arjunaHUD_backlog').filter(function(b){return b.status!=='done'}),f='';
['physics','chemistry','maths'].forEach(function(s){var b=d.getElementById('btn-backlog-'+s);if(b&&b.classList.contains('active'))f=s});
var q=function(b){return parseInt(b.count)||1},cnt={Physics:0,Chemistry:0,Maths:0};
all.forEach(function(b){var s=subOf(b.sub);if(cnt[s]!=null)cnt[s]+=q(b)});
if(sm){sm.innerHTML='<div class="im-tiles">'+Object.keys(cnt).map(function(k){return'<div class="im-tile'+(cnt[k]?' p':'')+'">'+k+'<b>'+cnt[k]+'</b></div>'}).join('')+'</div>';sm.style.cssText='display:block!important;width:100%!important'}
var list=all.filter(function(b){return!f||subOf(b.sub).toLowerCase()===f});
cn.innerHTML=list.length?list.map(function(b){var n=(b.lecDone?1:0)+(b.notesDone?1:0)+(b.dppDone?1:0);
return'<div class="im-card"><div style="display:flex;justify-content:space-between;gap:8px"><div><h4>'+esc(b.chap||b.task)+'</h4><div class="sb">'+esc(subOf(b.sub)||b.sub)+' · '+esc(b.task||'')+'</div></div><div class="im-act" style="margin:0"><button class="g" data-b="today" data-bid="'+esc(b.id)+'">+ Aaj</button></div></div><div class="im-line"><i style="width:'+Math.round(n/3*100)+'%"></i></div><div class="im-nodes">'+[['L','lecDone'],['N','notesDone'],['D','dppDone']].map(function(p){return'<button class="im-n'+(b[p[1]]?' on':'')+'" data-b="trk" data-f="'+p[1]+'" data-bid="'+esc(b.id)+'">'+p[0]+'</button>'}).join('')+'<em>Qty '+q(b)+'</em></div><div class="im-act"><button data-b="done" data-bid="'+esc(b.id)+'">Mark complete</button><button class="g" data-b="del" data-bid="'+esc(b.id)+'">Hatao</button></div></div>'}).join(''):'<div class="im-empty">Koi backlog pending nahi hai!</div>'}
d.addEventListener('click',function(e){var x=e.target.closest('[data-tid],[data-bid]');if(!x)return;
if(x.dataset.tid!=null){var t=(window.getTodoList?window.getTodoList():[]).find(function(a){return String(a.id)===x.dataset.tid});if(t)window.toggleLdnSubTask(t.id,x.dataset.s);return}
var b=J('arjunaHUD_backlog').find(function(a){return String(a.id)===x.dataset.bid});if(!b)return;var k=x.dataset.b;
if(k==='trk')window.toggleBacklogSubTracker(b.id,x.dataset.f);else if(k==='done')window.toggleBacklogStatus(b.id);else if(k==='del')window.deleteBacklogItem(b.id);else if(k==='today')window.addBacklogToTodo(b.id)});
function blc(){var c=d.getElementById('backlogContainer');if(!c)return;c.querySelectorAll('.custom-action-wrap').forEach(function(e){e.remove()});[].forEach.call(c.children,function(k){k.style.opacity='';k.querySelectorAll('button').forEach(function(x){if(/2px 8px/.test(x.style.cssText))x.removeAttribute('style')})})}
function wrap(){[['renderTodoList',plan],['renderBacklog',bl],['updateBacklogProgressHUD',blc]].forEach(function(p){var o=window[p[0]];if(typeof o!=='function'||o.im)return;var w=function(){var r=o.apply(this,arguments);try{p[1]()}catch(e){console.error(e)}return r};w.im=1;window[p[0]]=w;try{w()}catch(e){}})}
addEventListener('load',function(){setTimeout(wrap,300);setTimeout(wrap,1500)});
})();
(function(){var d=document,T={roadmap:'Roadmap',dashboard:'Progress','chapter-deep':'Chapter',module:'Module',practice:'Practice Zone',todo:'Aaj ka Plan',backlog:'Backlog Clear',flashcards:'Flashcards',formulas:'Formula Vault',leaderboard:'Leaderboard',analytics:'Study Analytics','smart-hud':'Auto Planner',errorbook:'Error Book',testanalysis:'Test Analysis',school:'School Work',revision:'Revision',settings:'Settings',heatmap:'Weak Topics',lofi:'Lo-fi',focus:'Focus Timer','app-hub':'Sab Features'};
var bar,last='';
function mk(){var w=d.querySelector('.header-wrapper');if(!w||d.getElementById('imTopBar'))return;bar=d.createElement('div');bar.id='imTopBar';bar.innerHTML='<button type="button">&larr; Home</button><b></b>';
bar.firstChild.addEventListener('click',function(){var v=last;if(typeof window.switchTab==='function')(v==='chapter-deep'||v==='module')?window.switchTab('roadmap'):(typeof window.goBackToHub==='function'?window.goBackToHub():window.switchTab('app-hub'))});w.insertBefore(bar,w.firstChild)}
function fc(){var f=Object.keys(window).filter(function(k){return/flashcard/i.test(k)&&typeof window[k]==='function'&&!/flip|rate/i.test(k)});f.forEach(function(k){try{window[k]()}catch(e){}});
var q=d.getElementById('cardQuestionText');if(q&&/Loading/.test(q.textContent))q.textContent='Pehle Formula Vault me formula jodo, phir yahan practice karo'}
function tick(){mk();var a=null,vis=[].filter.call(d.querySelectorAll('.section-view'),function(v){return getComputedStyle(v).display!=='none'});a=vis.filter(function(v){return v.id==='view-app-hub'})[0]||vis[0]||null;
var id=a?a.id.replace('view-',''):'app-hub';if(id===last)return;last=id;var sub=id!=='app-hub'&&id!=='login';d.body.classList.toggle('im-sub',sub);
if(bar||(bar=d.getElementById('imTopBar'))){bar.querySelector('b').textContent=T[id]||id.replace(/-/g,' ')}
if(id==='flashcards')setTimeout(fc,150);
setTimeout(function(){d.querySelectorAll('.hud-card').forEach(function(c){if(/Management panel|Backlog recovery HUD/i.test(c.textContent)&&!c.querySelector('#backlogContainer')&&c.textContent.length<400)c.classList.add('im-hide')})},300)}
(function(){var q=0;function sch(){if(!q){q=1;requestAnimationFrame(function(){q=0;tick()})}}[].forEach.call(d.querySelectorAll('.section-view'),function(v){new MutationObserver(sch).observe(v,{attributes:true,attributeFilter:['style','class']})});setInterval(tick,2000)})();
})();
(function(){var d=document,sheet,cards=[],home=[],cur=0;
function act(){var v=[].filter.call(d.querySelectorAll('.section-view'),function(x){return getComputedStyle(x).display!=='none'});var a=v.filter(function(x){return x.id==='view-app-hub'})[0]||v[0];return a?a.id.replace('view-',''):'app-hub'}
function leaf(root,txt){return[].filter.call(root.querySelectorAll('*'),function(e){return e.children.length===0&&e.textContent.trim().indexOf(txt)===0})[0]}
function card(el){var n=el,i=0;while(n&&i<8&&parseFloat(getComputedStyle(n).borderTopLeftRadius)<12){n=n.parentElement;i++}return n}
function find(){var v=d.getElementById('view-todo');if(!v)return[];return[leaf(v,'Lecture jodo'),leaf(v,'Custom task jodo')].map(function(e){return e&&card(e)})}
function mkSheet(){if(sheet)return;sheet=d.createElement('div');sheet.id='imAddSheet';sheet.innerHTML='<div class="box"><div class="tabs"><button type="button">Lecture (L-D-N)</button><button type="button">Custom task</button></div><div class="cs"></div></div>';d.body.appendChild(sheet);
var tb=sheet.querySelectorAll('.tabs button');tb[0].onclick=function(){pick(0)};tb[1].onclick=function(){pick(1)};sheet.addEventListener('click',function(e){if(e.target===sheet)close()})}
function pick(i){cur=i;sheet.querySelectorAll('.tabs button').forEach(function(b,j){b.classList.toggle('on',j===i)});cards.forEach(function(c,j){if(!c)return;c.style.display=j===i?'':'none';if(j===i){var b=c.children[1];if(b&&getComputedStyle(b).display==='none'&&c.children[0])c.children[0].click()}})}
function open(){mkSheet();cards=find();if(!cards[0]&&!cards[1])return;home=cards.map(function(c){return c?{p:c.parentNode,n:c.nextSibling}:null});
var cs=sheet.querySelector('.cs');cards.forEach(function(c){if(c){c.classList.remove('im-hide');cs.appendChild(c)}});sheet.classList.add('open');pick(0)}
function close(){if(!sheet||!sheet.classList.contains('open'))return;cards.forEach(function(c,j){if(c&&home[j]){c.style.display='';home[j].p.insertBefore(c,home[j].n);c.classList.add('im-hide')}});sheet.classList.remove('open')}
function tick(){var id=act(),b=d.getElementById('imTopBar');var lc=d.getElementById('todoListContainer');if(lc&&!lc.dataset.imo){lc.dataset.imo='1';new MutationObserver(function(){if(sheet&&sheet.classList.contains('open'))setTimeout(close,250)}).observe(lc,{childList:true})}d.body.classList.toggle('im-todo',id==='todo');
if(b&&!d.getElementById('imAddBtn')){var x=d.createElement('button');x.id='imAddBtn';x.type='button';x.textContent='+ Task';x.onclick=open;b.appendChild(x)}
var v=d.getElementById('view-'+id);if(!v||id==='app-hub'||id==='login'){return}
if(v.dataset.imc!==id+'1'){v.dataset.imc=id+'1';
if(id!=='chapter-deep'&&id!=='module')v.querySelectorAll('.btn-back-link').forEach(function(e){e.classList.add('im-hide')});
var h=v.querySelector('h1,h2');if(h){var n=h,ok=true;while(n.parentElement&&n.parentElement!==v){n=n.parentElement;if(n.classList&&(n.classList.contains('hud-card')||n.classList.contains('im-head')||n.classList.contains('im-card')))ok=false}if(ok&&n.parentElement===v)n.classList.add('im-hide')}}
if(id==='todo'&&!(sheet&&sheet.classList.contains('open'))){find().forEach(function(c){if(c)c.classList.add('im-hide')});
var t=leaf(v,'Tick L, D, N');if(t)t.classList.add('im-hide');
var hl=leaf(v,'History');if(hl){var hc=card(hl);if(hc&&!hc.dataset.imS){hc.dataset.imS='1';hc.classList.add('im-hist');var tl=hc.querySelector('[onclick*="loadActivityForDate"]');if(tl){var sc=tl.parentElement;sc.style.cssText+=';display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;padding:4px 14px 8px 2px;scrollbar-width:none';var x=new Date(),ds=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'),te=hc.querySelector('[onclick*="'+ds+'"]');if(te)setTimeout(function(){sc.scrollLeft=te.offsetLeft-sc.offsetWidth/2+te.offsetWidth/2},200)}}var r=hl.parentElement,k=0;while(r&&k<4&&getComputedStyle(r).display!=='flex'){r=r.parentElement;k++}if(r&&r!==v){r.style.flexWrap='wrap';r.style.gap='8px';var sl=r.querySelector('select');if(sl){sl.style.width='100%'}}}}}
(function(){var q=0;function sch(){if(!q){q=1;requestAnimationFrame(function(){q=0;tick()})}}[].forEach.call(d.querySelectorAll('.section-view'),function(v){new MutationObserver(sch).observe(v,{attributes:true,attributeFilter:['style','class']})});setInterval(tick,2000)})();
})();
(function(){var d=document,q=0;
function hist(){var v=d.getElementById('view-todo');if(!v||getComputedStyle(v).display==='none')return;
var sel=v.querySelector('select');if(sel&&!sel.dataset.im){sel.dataset.im='1';var r=sel.parentElement;r.style.flexWrap='wrap';r.style.gap='8px';sel.style.flex='1 1 100%';sel.style.width='100%'}
var pods=v.querySelectorAll('[onclick*="loadActivityForDate"]');if(!pods.length)return;var p=pods[0].parentElement,cur=localStorage.getItem('arjuna_selected_date')||'',first=!p.classList.contains('im-dates');p.classList.add('im-dates');
pods.forEach(function(e){var on=cur&&(e.getAttribute('onclick')||'').indexOf(cur)>-1;e.classList.toggle('im-sel',!!on);if(on&&first)setTimeout(function(){p.scrollLeft=e.offsetLeft-p.offsetWidth/2+e.offsetWidth/2},50)})}
function rank(){return;var c=d.getElementById('leaderboardListContainer');if(!c||!c.children.length||c.firstElementChild.classList.contains('im-row'))return;
var rows=[].slice.call(c.children).map(function(r){try{var i=r.children[0].children[1],raw=i.children[0].textContent,me=/YOU/.test(raw),nm=raw.replace(/[⭐]|\[YOU\]/g,'').trim(),m=nm.match(/^(.*?)\s*\((.*)\)$/);
return{n:m?m[1]:nm,city:m?m[2]:'',me:me,s:i.children[1].textContent.replace(/[^\x20-\x7E•]/g,'').replace(/\s+/g,' ').trim(),x:r.children[1].textContent.trim()}}catch(e){return null}}).filter(Boolean);
if(!rows.length)return;c.innerHTML=rows.map(function(r,i){return'<div class="im-row'+(r.me?' me':'')+(i==0?' t1':'')+'"><span class="rk">'+(i+1)+'</span><div class="nm">'+r.n+(r.me?' (Aap)':'')+'<small>'+(r.city?r.city+' · ':'')+r.s+'</small></div><span class="xp">'+r.x+'</span></div>'}).join('')}
function run(){q=0;try{hist();rank()}catch(e){}}
setInterval(run,2000);
})();
(function(){var d=document,K='arjuna_saathi_kb',V='arjuna_saathi_voice',SR=window.SpeechRecognition||window.webkitSpeechRecognition,rec=null,last='';
function kb(){try{return JSON.parse(localStorage.getItem(K)||'[]')||[]}catch(e){return[]}}function sv(x){localStorage.setItem(K,JSON.stringify(x))}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function tok(s){return String(s).toLowerCase().replace(/[^a-z0-9\u0900-\u097f ]/g,' ').split(/\s+/).filter(function(w){return w.length>2})}
function say(t){if(localStorage.getItem(V)==='off'||!window.speechSynthesis)return;try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(String(t).slice(0,300));u.lang='hi-IN';u.rate=1;speechSynthesis.speak(u)}catch(e){}}
function bub(c,u,t){c.innerHTML+='<div style="'+(u?'background:rgba(168,85,247,0.2);border-left:3px solid #a855f7;align-self:flex-end;':'background:rgba(0,240,255,0.1);border-left:3px solid var(--cyan-glow);')+'padding:10px;border-radius:6px;color:#fff;line-height:1.4;max-width:85%;">'+esc(t)+'</div>';c.scrollTop=c.scrollHeight}
function reply(t,r){var c=d.getElementById('aiChatMessages'),i=d.getElementById('aiChatUserInput');bub(c,1,t);i.value='';setTimeout(function(){bub(c,0,r)},300)}
function handle(){var i=d.getElementById('aiChatUserInput');if(!i)return false;var t=i.value.trim();if(!t)return false;
var m=t.match(/^(?:yaad rakho|seekho|sikho|learn)\s*[:\-]?\s*(.+?)\s*(?:=|->|\|)\s*(.+)$/i);
if(m){var a=kb();a.push({q:m[1],a:m[2]});sv(a);reply(t,'Yaad kar liya. Ab "'+m[1]+'" puchoge to bataunga.');return true}
if(/kya.*yaad hai|gyaan list|padh ke sunao|data padho/i.test(t)){var a2=kb();reply(t,a2.length?a2.map(function(x,n){return(n+1)+'. '+x.q+' = '+x.a}).join(' | '):'Abhi kuch yaad nahi hai. Likho: yaad rakho: sawaal = jawab');return true}
var qt=tok(t);if(qt.length){var best=null,bs=0;kb().forEach(function(x){var kt=tok(x.q);if(!kt.length)return;var c=kt.filter(function(w){return qt.indexOf(w)>-1}).length,s=c/Math.max(kt.length,qt.length>kt.length?kt.length+1:kt.length);if(s>bs){bs=s;best=x}});if(best&&bs>=0.6){reply(t,best.a);return true}}
return false}
function hook(){var o=window.sendAIChatMessage;if(typeof o!=='function'||o.imk)return;var w=function(){if(handle())return;return o.apply(this,arguments)};w.imk=1;window.sendAIChatMessage=w}
function panel(){var p=d.getElementById('imKb');if(!p){p=d.createElement('div');p.id='imKb';d.body.appendChild(p)}
var a=kb();p.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><h3>Saathi Gyaan</h3><button class="b" style="padding:6px 14px" id="imKbX">Band</button></div><p>Yahan likho jo Saathi ko sikhana hai. Phir chat me sawaal puchho, wo yahi se jawab dega.</p><input id="imKbQ" placeholder="Sawaal (jaise: Newton ka 2nd law)"><textarea id="imKbA" rows="3" placeholder="Jawab (chhota aur simple)"></textarea><button class="b" id="imKbS">Save karo</button><div>'+(a.length?a.map(function(x,n){return'<div class="it"><b>'+esc(x.q)+'</b><small>'+esc(x.a)+'</small><button data-r="'+n+'">Padho</button><button data-d="'+n+'">Hatao</button></div>'}).join(''):'<div class="it">Abhi kuch save nahi hai.</div>')+'</div>';
p.classList.add('open');p.querySelector('#imKbX').onclick=function(){p.classList.remove('open')};
p.querySelector('#imKbS').onclick=function(){var q=p.querySelector('#imKbQ').value.trim(),an=p.querySelector('#imKbA').value.trim();if(q&&an){var x=kb();x.push({q:q,a:an});sv(x);panel()}};
p.onclick=function(e){var b=e.target;if(b.dataset.d!=null){var x=kb();x.splice(+b.dataset.d,1);sv(x);panel()}if(b.dataset.r!=null){var y=kb()[+b.dataset.r];if(y)say(y.q+'. '+y.a)}}}
function mic(btn){if(!SR){var c=d.getElementById('aiChatMessages');if(c)bub(c,0,'Is browser me voice support nahi hai. Chrome use karo.');return}
if(rec){rec.stop();return}rec=new SR();rec.lang='hi-IN';rec.interimResults=false;btn.classList.add('rec');
rec.onresult=function(e){var i=d.getElementById('aiChatUserInput');i.value=e.results[0][0].transcript;window.sendAIChatMessage()};
rec.onend=function(){rec=null;btn.classList.remove('rec')};rec.onerror=function(){rec=null;btn.classList.remove('rec')};try{rec.start()}catch(e){rec=null;btn.classList.remove('rec')}}
function inject(){hook();var i=d.getElementById('aiChatUserInput');if(!i||d.getElementById('imMic'))return;var row=i.parentElement,send=row.querySelector('button');
function B(id,ic,fn){var b=d.createElement('button');b.type='button';b.id=id;b.className='im-vb';b.innerHTML='<i class="fas fa-'+ic+'"></i>';b.onclick=function(){fn(b)};row.insertBefore(b,send);return b}
B('imMic','microphone',mic);var sp=B('imSpk','volume-up',function(b){var off=localStorage.getItem(V)==='off';localStorage.setItem(V,off?'on':'off');b.classList.toggle('on',off);b.firstChild.className='fas fa-'+(off?'volume-up':'volume-mute');if(off===false&&window.speechSynthesis)speechSynthesis.cancel()});
if(localStorage.getItem(V)!=='off')sp.classList.add('on');else sp.firstChild.className='fas fa-volume-mute';B('imBook','book',panel)}
setInterval(function(){inject();var c=d.getElementById('aiChatMessages');if(c&&!c.dataset.imv){c.dataset.imv='1';new MutationObserver(function(){var l=c.lastElementChild;if(l&&!/flex-end/.test(l.getAttribute('style')||'')&&l.textContent!==last&&l.textContent.length<400){last=l.textContent;say(last)}}).observe(c,{childList:true})}},1500);
})();
(function(){var d=document,box,tm,vb,kind='';
var MSG={lecture:'Jaldi karo! Aaj class hai. JEE aspirant ki padhai me mehnat karni padti hai.',backlog:'Jaldi karo! Backlog clear karo. JEE ki padhai me mehnat karni padti hai.'};
function speak(){if(!box||!box.classList.contains('open')||!window.speechSynthesis)return;try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(MSG[kind]);u.lang='hi-IN';u.rate=1;u.onend=function(){if(box.classList.contains('open'))tm=setTimeout(speak,1200)};speechSynthesis.speak(u)}catch(e){}}
function stop(){clearTimeout(tm);clearInterval(vb);try{speechSynthesis.cancel()}catch(e){}if(box)box.classList.remove('open');try{var u=new URL(location.href);u.searchParams.delete('alarm');history.replaceState(null,'',u.pathname+u.search+u.hash)}catch(e){}}
function show(k){if(!MSG[k])return;kind=k;if(!box){box=d.createElement('div');box.id='imVA';box.innerHTML='<img src="arjuna-ai-fab.svg" alt=""><h2></h2><p></p><button type="button" id="imVAok">I am attending</button><small>Jab tak ye button nahi dabaoge, awaaz chalti rahegi</small>';d.body.appendChild(box);box.querySelector('#imVAok').onclick=stop;box.addEventListener('click',function(e){if(e.target.id!=='imVAok'&&!box.dataset.s){box.dataset.s='1';speak()}})}
box.dataset.s='';box.querySelector('h2').textContent=k==='backlog'?'Backlog ka time!':'Class ka time!';box.querySelector('p').textContent=MSG[k];box.classList.add('open');speak();
clearInterval(vb);vb=setInterval(function(){try{navigator.vibrate&&navigator.vibrate([500,250,500])}catch(e){}},3000)}
var p=new URLSearchParams(location.search).get('alarm');if(p)addEventListener('load',function(){setTimeout(function(){show(p)},400)});
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.type==='arjuna-go'&&e.data.kind)show(e.data.kind)});
})();
