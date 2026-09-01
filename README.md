# 🔬📈 Watchlab

股票追蹤前端 — 登入後管理你的自選股清單。

Frontend for a stock watchlist app. 搭配獨立的 Express + Prisma 後端使用。

## 技術棧

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** — UI
- **TanStack Query** — 伺服器資料 / API 快取
- **React Hook Form** + **Zod** — 表單與驗證
- **Zustand** — JWT 登入狀態（持久化於 localStorage）
- **axios** — API client（自動附帶 JWT）

## 功能

- 註冊 / 登入（JWT）
- 我的追蹤清單：新增、刪除股票
- 受保護頁面（未登入自動導回登入頁）

## 開始開發

```bash
npm install
cp .env.example .env.local   # 填入後端 API 位址
npm run dev
```

開啟 http://localhost:3000

## 環境變數

| 變數 | 說明 |
|------|------|
| `NEXT_PUBLIC_API_BASE_URL` | 後端 origin（本機 `http://localhost:5201`；線上填 Render 網址，不需附加 `/api/watchlab`）|

## 部署

適合部署到 **Vercel**。匯入 repo 後，在專案設定填入 `NEXT_PUBLIC_API_BASE_URL`，並記得把 Vercel 網址加進後端的 CORS 白名單。
