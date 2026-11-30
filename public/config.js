// Firebase web configuration for project "sara-hybrid-memo".
//
// These values are NOT secrets (Firebase web config is designed to be public),
// but they must match your project. Access to Gemini is protected by
// Firebase App Check, not by hiding these values.
//
// Where to find them:
//   Firebase console > Project settings (gear icon) > General >
//   "Your apps" > (Web app) > "SDK setup and configuration" > Config
//
// Never put service-account keys, Gemini API keys from AI Studio,
// or App Check debug tokens in this file.

export const firebaseConfig = {
  apiKey: "AIzaSyCO5j8gn5H7HS6n9LP4R27nmrq2DG70ypw",
  authDomain: "sara-hybrid-memo.firebaseapp.com",
  projectId: "sara-hybrid-memo",
  storageBucket: "sara-hybrid-memo.firebasestorage.app",
  messagingSenderId: "947517578987",
  appId: "1:947517578987:web:3eec01aed753d23da028ae",
};

// reCAPTCHA Enterprise site key used by App Check in production.
// TODO: Firebase console > Security > App Check > Apps tab > (Web app) >
//       register with reCAPTCHA Enterprise, then paste the site key here.
export const RECAPTCHA_ENTERPRISE_SITE_KEY = "TODO_RECAPTCHA_ENTERPRISE_SITE_KEY";

// When true on localhost, App Check uses the debug-token flow.
// The browser console prints "AppCheck debug token: ..." on first load;
// register it in Firebase console > Security > App Check > Apps tab >
// overflow menu > Manage debug tokens. Do not commit the token itself.
export const USE_APP_CHECK_DEBUG_ON_LOCALHOST = true;
