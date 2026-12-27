import {defineConfig} from "vite";import react from "@vitejs/plugin-react";import {resolve} from "node:path";
export default defineConfig({plugins:[react()],resolve:{alias:{"@smartbudget/core":resolve(import.meta.dirname,"../../packages/core/src/index.ts")}},server:{proxy:{"/api":"http://localhost:8787"}}});
