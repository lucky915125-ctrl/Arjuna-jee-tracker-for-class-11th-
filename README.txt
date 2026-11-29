APP BAND HONE PAR REMINDER (PUSH) KE STEPS

1) Firebase Console > Project settings > Cloud Messaging > Web Push certificates > "Generate key pair".
   Wo lambi key copy karo, aur index.html me ye line dhundho:
       window.ARJUNA_VAPID_KEY = window.ARJUNA_VAPID_KEY || "";
   Quote ke andar key paste karo.
2) Firebase project ko Blaze (pay as you go) plan par karo. Scheduled function ke liye zaroori hai. Itni chhoti use ka kharcha lagbhag 0 aata hai.
3) Computer par Node 18 install karo, phir is folder me:
       npm i -g firebase-tools
       firebase login
       firebase use arjuna-jee-tracker
       cd functions && npm i && cd ..
       firebase deploy --only functions
4) Firestore rules me reminders ke liye ye hona chahiye (app bina login ke bhi likhta hai):
       match /reminders/{id} { allow read, write: if true; }
5) App kholkar notification ki permission "Allow" karo, aur ek baar app kholkar chhod do.
   (Android: Settings > Apps > Arjuna > Battery > Unrestricted.)
