# HANDOVER — #BuildHybridAI 2026（締切 JST 2026-12-01 07:00）

## フェーズ1（2026-11-30）完了内容
- public/ 配下に SPA（index.html / app.js / config.js / style.css）
- 3モード：機密=ONLY_ON_DEVICE / 要約・リライト=PREFER_ON_DEVICE / 行動項目=ONLY_IN_CLOUD
- Firebase JS SDK 13.4.0 を gstatic CDN から読み込み（2026-11-30 に HTTP 200 と InferenceMode シンボルを確認）
- App Check：localhost はデバッグトークン、本番は reCAPTCHA Enterprise
- firebase.json / .firebaserc（sara-hybrid-memo）/ README / LICENSE(MIT) / DEVPOST.md
- firebase CLI：未インストール（2026-11-30 時点）、ログイン設定ファイルもなし

## 残作業
1. firebase CLI でのデプロイ（firebase-tools 導入 → login → deploy。公開は要承認）
2. 実機確認（Chrome で3モード）
3. デモ動画
4. Devpost 提出（提出は要承認）

## 完了済み
- config.js の Firebase 実値反映（フェーズ2）
- AI Logic（Gemini Developer API）有効化
- App Check 登録・RECAPTCHA_ENTERPRISE_SITE_KEY 反映（フェーズ3）
