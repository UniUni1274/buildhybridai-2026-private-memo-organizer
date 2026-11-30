# Private Memo Organizer — Hybrid AI with Firebase AI Logic

*Devpost submission draft — #BuildHybridAI 2026*

## Inspiration / The problem

Our memos mix the mundane with the sensitive: a grocery list next to a bank PIN,
meeting notes next to a colleague's health issue. Most AI note tools send
everything to the cloud, so people either avoid AI for private notes or accept
the privacy risk. On the other hand, purely on-device AI can't handle long
documents well. We wanted one tool that lets the user decide, per task, **where**
their data is processed — and shows it clearly.

## What it does

Private Memo Organizer is a single-page web app with three inference modes, each
with a visible execution badge:

1. **Confidential memo — `ON-DEVICE`**
   Classifies sensitivity (LOW / MEDIUM / HIGH), lists the kinds of sensitive
   data found, and produces a redacted version. Runs **only** on Gemini Nano in
   Chrome. If on-device AI is unavailable, the app says so and does **not** send
   the memo anywhere.
2. **Summarize / rewrite — `PREFER ON-DEVICE`**
   Everyday tasks run on-device for speed and zero cost, and transparently fall
   back to cloud Gemini when the device can't run the model.
3. **Action items from long text — `CLOUD`**
   Long meeting notes or threads are sent to cloud Gemini, which extracts a
   checklist with owners and due dates.

After every run, the app shows where the inference **actually** happened.

## How we used Firebase AI Logic

Every model call goes through the Firebase AI Logic web SDK (`firebase/ai`,
v13.4.0) with the Gemini Developer API backend. Each mode is a separate
`getGenerativeModel` instance with its own `InferenceMode`:

| Mode | Code | Why |
|---|---|---|
| Confidential | `InferenceMode.ONLY_ON_DEVICE` | The SDK throws instead of falling back to cloud — a hard privacy guarantee. We add a pre-check with the Chrome Prompt API's `LanguageModel.availability()` and discard any result whose `inferenceSource` is not on-device. |
| Summarize / rewrite | `InferenceMode.PREFER_ON_DEVICE` | Best UX: fast, free, offline-capable on supported devices; still works everywhere via cloud fallback. |
| Action items | `InferenceMode.ONLY_IN_CLOUD` | Long inputs exceed the on-device token limit; cloud Gemini handles them reliably. |

- `onDeviceParams.createOptions` declares expected input/output languages for the on-device session.
- `model.initializeDeviceModel()` is triggered from the user's click so the
  Gemini Nano download happens with explicit user intent and shows progress.
- `response.inferenceSource` drives the "Executed on" badge.
- **Firebase App Check** protects the Gemini endpoint (reCAPTCHA Enterprise in
  production, debug tokens during development).
- **Firebase Hosting** serves the app.

## Value proposition

- **Privacy by design, not by policy**: sensitive memos physically cannot reach the cloud.
- **Transparency**: users always see where their data was processed.
- **Cost-efficient**: on-device inference is free; cloud is used only when it adds value.
- **Zero install**: it's just a web page in Chrome.

## Challenges

- Designing a confidential mode that is safe even when things go wrong — we
  layered three guards (availability pre-check, `ONLY_ON_DEVICE`, and a
  post-check on `inferenceSource`).
- On-device model availability varies (browser version, flags, hardware, model
  download state), so the UI had to explain each state clearly.
- App Check is enforced for Firebase AI Logic, so development needed the
  debug-token flow from day one.

## What we learned

- Firebase AI Logic's `InferenceMode` makes hybrid routing a one-line decision
  per feature, instead of maintaining two separate AI stacks.
- Exposing `inferenceSource` to users builds trust more than any privacy policy text.
- On-device models are great for short, private tasks; cloud models remain the
  right tool for long-context extraction.

## What's next

- Local storage of memos with on-device auto-tagging.
- Multilingual on-device support as Chrome adds languages.
- Structured (JSON) output for action items to sync with task managers.

## Built with

Firebase AI Logic · Gemini (Developer API) · Gemini Nano / Chrome Prompt API ·
Firebase App Check · Firebase Hosting · JavaScript
