# vyslo-chat-embed
Render用。TARGET_URL（既定: https://vyslo-chat10142245.edgeone.dev/）をサーバー経由で画面いっぱいに配信します。
Start: `node server.js` / Health: `/healthz` / 任意: PROXY_SECRET

## 注意（公開URLについて）
- Render で公開するときは、**URL（サービス名）に必ず `mfmikakann-site` を含めること**。
  - 公開中: `https://mfmikakann-site-vyslo-chat-proxy-mhgp.onrender.com`
  - 公開中（2026-12-23 追加・シンガポール）: `https://mfmikakann-site-vyslo-chat-proxy-b24e.onrender.com`
  - 公開中（2026-12-24 追加・シンガポール）: `https://mfmikakann-site-vyslo-chat-proxy-d38i.onrender.com`
  - 公開中（2026-12-24 追加・シンガポール・別アカウント）: `https://mfmikakann-site-vyslo-chat-proxy-ea3e.onrender.com`
  - 公開中（2026-12-25 追加・シンガポール・別アカウント）: `https://mfmikakann-site-vyslo-chat-proxy-pnky.onrender.com`
  - 公開中（2026-12-27 追加・シンガポール・別アカウント）: `https://mfmikakann-site-vyslo-chat-proxy-0k8v.onrender.com`
  - 公開中（2026-12-29 追加・シンガポール・別アカウント）: `https://mfmikakann-site-vyslo-chat-proxy-sixz.onrender.com`
  - 公開中（2026-12-30 追加・シンガポール・別アカウント）: `https://mfmikakann-site-vyslo-chat-proxy-kiqw.onrender.com`
  - 公開中（2026-12-31 追加・シンガポール・別アカウント）: `https://mfmikakann-site-vyslo-chat-proxy-f2sl.onrender.com`
- Render の URL はサービス名から決まるため、`render.yaml` の `name` や Render ダッシュボードのサービス名を変更する場合も `mfmikakann-site` を外さないでください。
