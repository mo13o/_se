# SmartBudget 智慧學生財務管理系統

以 React、TypeScript、Hono、Cloudflare Workers 與 D1 建立的同源全端學生財務工具。所有「智慧」功能都是可解釋的公式與 Regex 規則，不使用 AI，也不連接銀行或金流。

## 本機啟動

使用 Node.js 24 LTS 與 npm。VS Code 請開啟含有 package.json 的 SmartBudget 資料夾。

```bash
npm ci
npm run start:local
```

首次安裝後，按 Ctrl+Shift+B 即可執行本機啟動工作。此工作會套用 D1 migration、建置並啟動 Wrangler。看到 Ready 後開啟 http://127.0.0.1:8787/register ，使用測試帳號。保持終端機開啟。若 8787 已被使用，先停止先前啟動的服務。

每份專案的本機資料存於自己的 .wrangler 目錄，請勿上傳。若 Windows 安裝時出現 workspace 連結 EPERM，可改用 npm ci --workspaces=false。

## 品質檢查

```bash
npm run typecheck
npm run test:unit
npm run build
```

## Cloudflare 部署

1. `npx wrangler login`，建立 D1：`npx wrangler d1 create smartbudget-db`。
2. 將 `wrangler.jsonc` 的假 UUID 替換為實際 `database_id`，並把 `APP_ENV` 改為 `production`、`APP_ORIGIN` 改為正式 HTTPS 網址。
3. 設定必要 secrets，執行 `npm run db:migrate:remote && npm run deploy`。

目前未替任何帳號部署，也未發布 npm 套件。`@smartbudget/core` 是本地 workspace 名稱，發布前需換成使用者持有的 npm scope。

## 已知限制

目前支援帳號、分類、交易、總預算、分類預算滑桿、Dashboard、分析摘要、快速解析草稿、CSV、儲蓄目標與訂閱管理。目標與訂閱編輯、儲蓄明細管理、快速記帳批次確認、提醒等功能待補。密碼 PBKDF2 在本地使用 100,000 次迭代，正式部署前必須依 Workers CPU 額度實測並採用規格要求的安全參數或經審查的相容方案。
