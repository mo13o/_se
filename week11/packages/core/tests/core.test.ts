import {describe,expect,it} from "vitest";
import {advanceBillingDate,calculateBudgetUsage,calculateDailyBudget,parseMoneyMinor,parseQuickEntry,predictMonthlyExpense} from "../src/index.js";
describe("core",()=>{
  it("parses money without floating point drift",()=>{expect(parseMoneyMinor("450.50")).toBe(45050);expect(()=>parseMoneyMinor("1.234")).toThrow();});
  it("calculates boundaries",()=>{expect(calculateBudgetUsage(8000,10000).status).toBe("warning");expect(calculateBudgetUsage(10000,10000).status).toBe("exceeded");});
  it("forecasts and daily budget",()=>{expect(predictMonthlyExpense(750000,15,30)).toBe(1500000);expect(calculateDailyBudget(1200000,750000,16)).toBe(28125);});
  it("advances anchored dates",()=>{expect(advanceBillingDate("2025-01-31","monthly",31)).toBe("2025-02-28");expect(advanceBillingDate("2024-02-29","yearly",29)).toBe("2025-02-28");});
  it("parses quick entries",()=>{const result=parseQuickEntry("午餐150元，公車30元",{today:"2026-12-18"});expect(result.drafts.map(x=>x.amountMinor)).toEqual([15000,3000]);});
});
