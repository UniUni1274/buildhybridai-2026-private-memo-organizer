# Private Memo Organizer — Hybrid AI with Firebase AI Logic

A single-page web app (Chrome) that organizes your memos with **hybrid AI**:
confidential memos stay on your device, everyday tasks prefer on-device AI,
and heavy long-text work goes to cloud Gemini — all through **Firebase AI Logic** (`firebase/ai`).

| Mode | Badge | Firebase AI Logic setting | Behavior |
|---|---|---|---|
| Confidential memo (classify + redact) | `ON-DEVICE` | `InferenceMode.ONLY_ON_DEVICE` | Gemini Nano via Chrome Prompt API. If unavailable, the app shows a message and **never sends the memo to the cloud**. |
| Summarize / rewrite | `PREFER ON-DEVICE` | `InferenceMode.PREFER_ON_DEVICE` | On-device when available, otherwise falls back to cloud Gemini. |
| Action items from long text | `CLOUD` | `InferenceMode.ONLY_IN_CLOUD` | Cloud Gemini (Gemini Developer API backend). |

After each run, the app shows where the inference actually ran, using `response.inferenceSource`.

## Tech

- Plain HTML/CSS/JS (ES modules), no build step.
- Firebase JS SDK **13.4.0** loaded from the official CDN (`www.gstatic.com/firebasejs/13.4.0/...`).
- Firebase AI Logic with `GoogleAIBackend` (Gemini Developer API — no-cost tier).
- Firebase App Check (reCAPTCHA Enterprise in production, debug token on localhost).
- Firebase Hosting.

## Requirements

- Chrome desktop **139+** for on-device inference.
  Enable `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` and restart Chrome.
  You can check model status in DevTools: `await LanguageModel.availability()`.
- A Firebase project (this repo targets `sara-hybrid-memo`) with:
  - Firebase AI Logic enabled with the **Gemini Developer API** provider.
  - A registered **Web app**.
  - **App Check** configured (App Check is enforced for Firebase AI Logic).
- Firebase CLI (`npm i -g firebase-tools`) for deploying.

## Setup

1. **Register a Web app** — Firebase console → Project settings → General → Your apps → Add app (Web).
   Copy the config into `public/config.js` (replace every `TODO_...` value).
2. **Enable Firebase AI Logic** — Firebase console → AI Logic → Get started → choose **Gemini Developer API**.
3. **App Check**
   - Production: Firebase console → Security → App Check → Apps → register the web app with
     **reCAPTCHA Enterprise**; paste the site key into `RECAPTCHA_ENTERPRISE_SITE_KEY` in `public/config.js`.
   - Development: run on `localhost`. The console prints `AppCheck debug token: ...`.
     Register it under App Check → Apps → ⋮ → **Manage debug tokens**. Do not commit the token.
4. **Run locally**
   ```bash
   cd public
   python3 -m http.server 5000
   # open http://localhost:5000 in Chrome
   ```
   or `firebase emulators:start --only hosting` / `firebase serve --only hosting`.
5. **Deploy**
   ```bash
   firebase login
   firebase deploy --only hosting
   ```

## Privacy design

- Confidential mode uses `ONLY_ON_DEVICE`; the SDK throws instead of falling back to cloud.
- The app also checks on-device availability **before** calling the model and refuses to run if it is unavailable.
- As an extra guard, any confidential-mode result whose `inferenceSource` is not on-device is discarded.

## Limitations

- On-device inference supports single-turn text generation; max ~9,216 tokens on device.
- On-device input/output is configured for English (`languages: ["en"]`).
- First on-device run may download Gemini Nano (can take minutes).

## License

MIT — see [LICENSE](LICENSE).
