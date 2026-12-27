# 架構

瀏覽器由同一 Cloudflare Worker 提供 React SPA 與 `/api/v1` Hono API。API 以 HttpOnly cookie 驗證 session，所有 ownable SQL 均綁定中介層解析出的 `user_id`。D1 負責持久化、外鍵與儲蓄非負 trigger；`@smartbudget/core` 同時供前後端使用，僅含 deterministic 純函式。

安全邊界：前端不接觸 D1 或 session token；寫入要求精確 Origin；API no-store；React 預設 escape；所有 SQL 值使用 prepared statement bind。
