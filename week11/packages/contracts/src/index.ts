import {z} from "zod";
export const id=z.string().uuid();
export const month=z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
export const date=z.string().date();
export const money=z.number().int().min(1).max(100_000_000);
export const txType=z.enum(["income","expense"]);
export const transactionInput=z.object({type:txType,categoryId:id,amountMinor:money,date,description:z.string().trim().min(1).max(100),note:z.string().max(300).default("")}).strict();
export const registerInput=z.object({name:z.string().trim().min(1).max(50),email:z.string().trim().email().max(254),password:z.string().min(12).max(128)}).strict();
export const loginInput=z.object({email:z.string().trim().email().max(254),password:z.string().min(1).max(128)}).strict();
