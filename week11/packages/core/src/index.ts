export type TxType = "income" | "expense";
export type BudgetStatus = {budgetMinor:number|null; expenseMinor:number; remainingMinor:number|null; usagePercent:number|null; status:"no_budget"|"normal"|"warning"|"exceeded"};

const safe = (value:number, min=0) => {
  if (!Number.isSafeInteger(value) || value < min) throw new RangeError("invalid amount");
  return value;
};

export function parseMoneyMinor(input:string):number {
  if (!/^\d+(?:\.\d{1,2})?$/.test(input)) throw new RangeError("invalid money");
  const [whole, fraction=""] = input.split(".");
  const result = Number(whole) * 100 + Number(fraction.padEnd(2,"0"));
  if (!Number.isSafeInteger(result) || result <= 0 || result > 100_000_000) throw new RangeError("invalid money");
  return result;
}
export function formatMoneyMinor(value:number):string {
  safe(Math.abs(value));
  return new Intl.NumberFormat("zh-TW",{style:"currency",currency:"TWD",minimumFractionDigits:0,maximumFractionDigits:2}).format(value/100);
}
export function calculateBalance(incomeMinor:number, expenseMinor:number):number {
  safe(incomeMinor); safe(expenseMinor); const result=incomeMinor-expenseMinor;
  if (!Number.isSafeInteger(result)) throw new RangeError("amount overflow"); return result;
}
export function calculateBudgetUsage(expenseMinor:number,budgetMinor:number|null):BudgetStatus {
  safe(expenseMinor);
  if (budgetMinor===null) return {budgetMinor:null,expenseMinor,remainingMinor:null,usagePercent:null,status:"no_budget"};
  safe(budgetMinor,1); const usage=expenseMinor/budgetMinor*100;
  return {budgetMinor,expenseMinor,remainingMinor:budgetMinor-expenseMinor,usagePercent:usage,status:usage>=100?"exceeded":usage>=80?"warning":"normal"};
}
export function predictMonthlyExpense(expenseMinor:number,elapsedDays:number,totalDays:number):number {
  safe(expenseMinor); if(!Number.isInteger(elapsedDays)||!Number.isInteger(totalDays)||totalDays<28||totalDays>31||elapsedDays<1||elapsedDays>totalDays) throw new RangeError("invalid input");
  const result=Math.round(expenseMinor/elapsedDays*totalDays); return safe(result);
}
export function calculateDailyBudget(budgetMinor:number,expenseMinor:number,remainingDays:number):number {
  safe(budgetMinor,1); safe(expenseMinor); if(!Number.isInteger(remainingDays)||remainingDays<1||remainingDays>31) throw new RangeError("invalid input");
  return Math.floor(Math.max(budgetMinor-expenseMinor,0)/remainingDays);
}
export function calculateSavingsProgress(currentMinor:number,targetMinor:number) {
  safe(currentMinor); safe(targetMinor,1); return {progressPercent:currentMinor/targetMinor*100,remainingMinor:Math.max(targetMinor-currentMinor,0),completed:currentMinor>=targetMinor};
}
const parseDate=(value:string)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new RangeError("invalid date");const [y,m,d]=value.split("-").map(Number);const date=new Date(Date.UTC(y!,m!-1,d));if(date.toISOString().slice(0,10)!==value)throw new RangeError("invalid date");return {y:y!,m:m!,d:d!};};
export function monthBounds(month:string){if(!/^\d{4}-\d{2}$/.test(month))throw new RangeError("invalid month");const [y,m]=month.split("-").map(Number);if(m!<1||m!>12)throw new RangeError("invalid month");const end=new Date(Date.UTC(y!,m!,1));return {start:`${month}-01`,endExclusive:end.toISOString().slice(0,10),totalDays:new Date(Date.UTC(y!,m!,0)).getUTCDate()};}
export function calculateRequiredMonthly(current:number,target:number,today:string,deadline:string):number|null {safe(current);safe(target,1);const t=parseDate(today),d=parseDate(deadline);const remaining=Math.max(target-current,0);if(remaining===0)return 0;if(deadline<today)return null;return Math.ceil(remaining/((d.y-t.y)*12+d.m-t.m+1));}
export function calculateAnnualSubscription(amountMinor:number,cycle:"monthly"|"yearly"){safe(amountMinor,1);const result=cycle==="monthly"?amountMinor*12:amountMinor;return safe(result,1);}
export function advanceBillingDate(value:string,cycle:"monthly"|"yearly",anchorDay:number):string {const p=parseDate(value);if(!Number.isInteger(anchorDay)||anchorDay<1||anchorDay>31)throw new RangeError("invalid anchor");const month=cycle==="monthly"?p.m:p.m-1;const year=cycle==="monthly"?p.y:p.y+1;const target=new Date(Date.UTC(year,month,1));const days=new Date(Date.UTC(target.getUTCFullYear(),target.getUTCMonth()+1,0)).getUTCDate();target.setUTCDate(Math.min(anchorDay,days));return target.toISOString().slice(0,10);}

export type QuickDraft={draftId:string;description:string;amountMinor:number;date:string;type:TxType;suggestedCategoryName:string};
const keywords:[RegExp,string][]=[[/早餐|午餐|晚餐|飲料|餐費/,"餐飲"],[/公車|捷運|火車|車資/,"交通"],[/電影|遊戲/,"娛樂"],[/書籍|課本|文具/,"學習"],[/衣服|購物/,"購物"],[/房租|宿舍/,"住宿"],[/訂閱|Netflix|Spotify/i,"訂閱"]];
export function parseQuickEntry(text:string,options:{today:string;defaultDate?:string}) {parseDate(options.today);if(text.length>500)throw new RangeError("text too long");const drafts:QuickDraft[]=[];const unparsed:{text:string;reason:string}[]=[];if(/\d,\d/.test(text))return {drafts,unparsed:[{text,reason:"不支援千分位，請輸入純數字"}]};const parts=text.normalize("NFKC").replace(/[；;]/g,"\n").split(/\n|，|,(?!\d)|。/).map(x=>x.trim()).filter(Boolean);for(const original of parts.slice(0,20)){let part=original,date=options.defaultDate??options.today;const dateMatch=part.match(/^(今天|昨天|\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2})\s*/);try{if(dateMatch){part=part.slice(dateMatch[0].length);if(dateMatch[1]==="昨天"){const d=new Date(options.today+"T00:00:00Z");d.setUTCDate(d.getUTCDate()-1);date=d.toISOString().slice(0,10);}else if(dateMatch[1]!=="今天"){date=dateMatch[1]!.includes("/")?`${options.today.slice(0,4)}-${dateMatch[1]!.split("/").map(v=>v.padStart(2,"0")).join("-")}`:dateMatch[1]!;parseDate(date);}}if(date>options.today)throw new Error();}catch{unparsed.push({text:original,reason:"日期無效或在未來"});continue;}let type:TxType=/^收入\s*|生活費|獎學金|打工薪資|打工/.test(part)?"income":"expense";if(/^支出\s*/.test(part))type="expense";part=part.replace(/^(收入|支出)\s*/,"");const match=part.match(/^(.+?)\s*(?:NT\$|\$)?\s*(\d+(?:\.\d{1,2})?)\s*元?$/i);if(!match||/\d/.test(match?.[1]??"")){unparsed.push({text:original,reason:"未辨識或包含多個金額"});continue;}try{const description=match[1]!.trim();const amountMinor=parseMoneyMinor(match[2]!);const category=keywords.find(([r])=>r.test(description))?.[1]??(type==="income"?"其他收入":"其他支出");drafts.push({draftId:crypto.randomUUID(),description,amountMinor,date,type,suggestedCategoryName:category});}catch{unparsed.push({text:original,reason:"金額無效"});}}return {drafts,unparsed};}
