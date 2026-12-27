# 決策紀錄

## 2026-12-18：分階段交付

先完成可執行的安全垂直切片（auth → categories → transactions → budgets → analytics → reports），避免以 mock 取代後端。儲蓄與訂閱保留完整 schema，後續補 API/UI。這是實作進度揭露，不更改原商業規則。

## 2026-12-18：套件 scope

未取得使用者 npm 帳號前採本地 `@smartbudget/core`，不冒用或猜測公開 scope。

## 2026-12-18：密碼參數

Web Crypto PBKDF2 先以 100,000 iterations 供本機可執行驗證。規格要求正式環境至少 600,000 或經審查替代方案；部署前必須量測 Workers CPU/延遲後提升，不將目前參數描述為正式安全驗證完成。

## 2026-12-18：本機可信來源

Development 模式明確允許 `http://localhost:8787` 與 `http://127.0.0.1:8787`，避免本機主機名稱差異阻擋註冊。Production 仍只接受 `APP_ORIGIN` 的精確值。
