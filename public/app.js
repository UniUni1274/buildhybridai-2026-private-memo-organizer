// Private Memo Organizer — Hybrid AI with Firebase AI Logic
// All inference goes through Firebase AI Logic (firebase/ai). No other model API is called.
// Firebase JS SDK v13.4.0 (CDN build, verified reachable 2026-11-30).

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app-check.js";
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-ai.js";
import {
  firebaseConfig,
  RECAPTCHA_ENTERPRISE_SITE_KEY,
  USE_APP_CHECK_DEBUG_ON_LOCALHOST,
} from "./config.js";

const $ = (id) => document.getElementById(id);

// ---------- Firebase + App Check ----------
const isLocalhost = ["localhost", "127.0.0.1"].includes(location.hostname);
if (isLocalhost && USE_APP_CHECK_DEBUG_ON_LOCALHOST) {
  // Debug-token flow: the SDK prints "AppCheck debug token: ..." in the console.
  // Register it in Firebase console > Security > App Check > Manage debug tokens.
  self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}

const app = initializeApp(firebaseConfig);
try {
  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(RECAPTCHA_ENTERPRISE_SITE_KEY),
    isTokenAutoRefreshEnabled: true,
  });
  $("appcheck-status").textContent =
    isLocalhost && USE_APP_CHECK_DEBUG_ON_LOCALHOST ? "initialized (debug token mode)" : "initialized (reCAPTCHA Enterprise)";
} catch (e) {
  $("appcheck-status").textContent = "FAILED: " + e.message;
  $("appcheck-status").className = "warn";
}

// Gemini Developer API backend (no-cost tier; no Vertex/Agent Platform billing needed).
const ai = getAI(app, { backend: new GoogleAIBackend() });

// On-device params: Chrome Prompt API (Gemini Nano). Output language limited to English.
const LANG = { expectedInputs: [{ type: "text", languages: ["en"] }], expectedOutputs: [{ type: "text", languages: ["en"] }] };

// ---------- Three models, one per mode ----------
const models = {
  // 1) Confidential: ONLY_ON_DEVICE — SDK throws instead of falling back to cloud.
  confidential: getGenerativeModel(ai, {
    mode: InferenceMode.ONLY_ON_DEVICE,
    onDeviceParams: { createOptions: LANG },
  }),
  // 2) Summarize/rewrite: PREFER_ON_DEVICE — on-device if available, cloud fallback.
  rewrite: getGenerativeModel(ai, {
    mode: InferenceMode.PREFER_ON_DEVICE,
    onDeviceParams: { createOptions: LANG },
  }),
  // 3) Action items from long text: ONLY_IN_CLOUD — cloud Gemini (larger context).
  actions: getGenerativeModel(ai, {
    mode: InferenceMode.ONLY_IN_CLOUD,
    // Default cloud model is used (see README). Uncomment to pin one:
    // inCloudParams: { model: "gemini-3.5-flash-lite" },
  }),
};

const PROMPTS = {
  confidential: (t) =>
    `You are a privacy assistant. For the memo below:\n` +
    `1. Classify its sensitivity as LOW, MEDIUM or HIGH.\n` +
    `2. List the kinds of sensitive information found (e.g. names, phone numbers, addresses, health, finance, passwords).\n` +
    `3. Output a redacted version where each sensitive item is replaced by [REDACTED:<kind>].\n\nMemo:\n${t}`,
  summarize: (t) => `Summarize the following memo in 3 concise bullet points:\n\n${t}`,
  rewrite: (t) => `Rewrite the following memo so it is clear, well-structured and polite. Keep the meaning:\n\n${t}`,
  actions: (t) =>
    `Extract every action item from the text below. Return a Markdown checklist. ` +
    `For each item include owner and due date if mentioned (otherwise "unassigned" / "no date").\n\n${t}`,
};

// ---------- On-device availability (detection only, no inference) ----------
async function onDeviceAvailability() {
  if (typeof self.LanguageModel === "undefined") return "unsupported";
  try {
    return await self.LanguageModel.availability(LANG); // available | downloadable | downloading | unavailable
  } catch {
    return "unavailable";
  }
}

async function refreshOnDeviceStatus() {
  const a = await onDeviceAvailability();
  const el = $("ondevice-status");
  const label = {
    available: "available",
    downloadable: "downloadable (will download on first ON-DEVICE run)",
    downloading: "downloading…",
    unavailable: "unavailable on this device",
    unsupported: "not supported in this browser (needs Chrome desktop 139+ with Prompt API enabled)",
  }[a] || a;
  el.textContent = label;
  el.className = a === "unavailable" || a === "unsupported" ? "warn" : "";
  return a;
}
refreshOnDeviceStatus();

// ---------- UI ----------
const currentMode = () => document.querySelector('input[name="mode"]:checked').value;
document.querySelectorAll('input[name="mode"]').forEach((r) =>
  r.addEventListener("change", () => ($("rewrite-options").hidden = currentMode() !== "rewrite"))
);

function showSource(src) {
  const s = String(src || "").toUpperCase();
  const el = $("source");
  if (s.includes("DEVICE")) { el.textContent = "ON-DEVICE"; el.className = "badge badge-ondevice"; }
  else if (s.includes("CLOUD")) { el.textContent = "CLOUD"; el.className = "badge badge-cloud"; }
  else if (s === "BLOCKED") { el.textContent = "BLOCKED (not sent)"; el.className = "badge badge-blocked"; }
  else { el.textContent = s || "—"; el.className = "badge"; }
}

const deviceInit = new WeakSet();
async function ensureDeviceModel(model) {
  // Must be called from a user gesture before the first on-device prompt.
  if (deviceInit.has(model) || typeof model.initializeDeviceModel !== "function") return;
  deviceInit.add(model);
  await model.initializeDeviceModel((v) => {
    $("progress").textContent = `Downloading on-device model: ${Math.round(v * 10000) / 100}%`;
  });
}

$("run").addEventListener("click", async () => {
  const text = $("memo").value.trim();
  const mode = currentMode();
  $("output").textContent = "";
  showSource("");
  if (!text) { $("output").textContent = "Please enter a memo."; return; }

  $("run").disabled = true;
  $("progress").textContent = "Running…";
  try {
    let model, prompt;
    if (mode === "confidential") {
      // Hard guard: never reach the cloud for confidential memos.
      const a = await refreshOnDeviceStatus();
      if (a === "unsupported" || a === "unavailable") {
        showSource("BLOCKED");
        $("output").textContent =
          "On-device AI is not available in this environment, so this confidential memo was NOT processed.\n" +
          "It was not sent anywhere. Use Chrome desktop (139+) with the Prompt API (Gemini Nano) enabled.";
        return;
      }
      model = models.confidential;
      prompt = PROMPTS.confidential(text);
      await ensureDeviceModel(model);
    } else if (mode === "rewrite") {
      model = models.rewrite;
      prompt = PROMPTS[$("rewrite-task").value](text);
      const a = await onDeviceAvailability();
      if (a !== "unsupported" && a !== "unavailable") await ensureDeviceModel(model);
    } else {
      model = models.actions;
      prompt = PROMPTS.actions(text);
    }

    const result = await model.generateContent(prompt);
    const src = result.response.inferenceSource;

    if (mode === "confidential" && !String(src || "").toUpperCase().includes("DEVICE")) {
      // Defensive: ONLY_ON_DEVICE should never return a cloud result.
      showSource("BLOCKED");
      $("output").textContent = "Unexpected non-on-device result discarded.";
      return;
    }
    showSource(src);
    $("output").textContent = result.response.text();
  } catch (e) {
    console.error(e);
    $("output").textContent =
      (mode === "confidential" ? "On-device processing failed; nothing was sent to the cloud.\n" : "") +
      "Error: " + (e && e.message ? e.message : String(e));
  } finally {
    $("run").disabled = false;
    $("progress").textContent = "";
  }
});
