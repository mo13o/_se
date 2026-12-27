# 測試報告

執行結果由本次實際命令更新，不預填通過狀態。

| 項目 | 結果 |
|---|---|
| OS | Windows / PowerShell |
| Node / npm | Node >=22 專案基線；npm 實際完成依賴解析 |
| 核心單元測試 | 5 passed / 0 failed（Vitest 5.1.2） |
| 核心覆蓋率 | statements 52.5%、branches 55.05%、functions 58.82%、lines 71.42%；未達規格 90%，列為待補 |
| TypeScript | core、contracts、API、web 均通過 `tsc --noEmit` |
| Production build | Vite 8.4.4 成功；JS 271.16 kB、CSS 4.79 kB（未壓縮） |
| D1 migration | 本機 0001 成功，22 commands；Wrangler debug log 因沙箱外路徑 EPERM，但 migration 完成 |
| 依賴稽核 | `npm audit --omit=dev`：0 vulnerabilities |
| Playwright E2E | 尚未執行 |
| Cloud smoke | 未部署 |
