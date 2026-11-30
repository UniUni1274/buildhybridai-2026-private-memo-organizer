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
  apiKey: "TODO_API_KEY", // TODO: Project settings > General > Your apps > Web app > apiKey
  authDomain: "sara-hybrid-memo.firebaseapp.com", // TODO: confirm in the same Config snippet
  projectId: "sara-hybrid-memo",
  storageBucket: "TODO_STORAGE_BUCKET", // TODO: copy from Config snippet (e.g. sara-hybrid-memo.firebasestorage.app)
  messagingSenderId: "TODO_MESSAGING_SENDER_ID", // TODO: copy from Config snippet
  appId: "TODO_APP_ID", // TODO: copy from Config snippet (format 1:<number>:web:<hex>)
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
