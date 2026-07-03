// =======================================================
// FIREBASE CONFIG — ഇവിടെ നിങ്ങളുടെ സ്വന്തം Firebase project
// config ഒട്ടിക്കുക (Firebase Console → Project settings →
// General → Your apps → SDK setup and configuration → Config)
// =======================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "PASTE_YOUR_API_KEY_HERE",
  authDomain: "PASTE_YOUR_PROJECT.firebaseapp.com",
  projectId: "PASTE_YOUR_PROJECT_ID",
  storageBucket: "PASTE_YOUR_PROJECT.appspot.com",
  messagingSenderId: "PASTE_YOUR_SENDER_ID",
  appId: "PASTE_YOUR_APP_ID"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// 11 യൂണിറ്റുകളുടെ default പേരുകൾ — Firestore-ൽ ആദ്യമായി
// "units" collection ഒഴിഞ്ഞു കിടക്കുമ്പോൾ മാത്രം ഇത് seed
// ചെയ്യാൻ വേണ്ടി app.js ഇത് ഉപയോഗിക്കും. ശേഷം admin panel-ൽ
// നിന്ന് ഓരോ യൂണിറ്റിന്റെയും പേര് മാറ്റാം.
export const DEFAULT_UNITS = [
  "Unit 1", "Unit 2", "Unit 3", "Unit 4", "Unit 5",
  "Unit 6", "Unit 7", "Unit 8", "Unit 9", "Unit 10", "Unit 11"
];

export const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
