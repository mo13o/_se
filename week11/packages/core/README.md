# @smartbudget/core

SmartBudget 的零相依純 TypeScript 計算套件。金額一律為 TWD 最小單位（分），函式不讀取資料庫、網路或系統時間。

```ts
import { calculateBudgetUsage } from "@smartbudget/core";
calculateBudgetUsage(840000, 1200000);
```

規則式快速記帳只支援文件列出的有限句型，不使用 AI，也不應被當成財務建議。
