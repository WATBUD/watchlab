"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const token = useAuthStore((s) => s.token);
  const clearToken = useAuthStore((s) => s.clearToken);

  useEffect(() => setMounted(true), []);
  const loggedIn = mounted && !!token;

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-8 p-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">📈 Stock Tracker</h1>
        <p className="mt-2 text-muted-foreground">
          追蹤你的股票清單 · Next.js + shadcn/ui + TanStack Query
        </p>
      </div>

      <Card className="w-full">
        <CardHeader>
          <CardTitle>{loggedIn ? "已登入" : "開始使用"}</CardTitle>
          <CardDescription>
            {loggedIn ? "前往你的股票追蹤清單。" : "請先登入或註冊帳號。"}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {loggedIn ? (
            <>
              <Link href="/stocks" className={buttonVariants()}>
                我的追蹤清單
              </Link>
              <Link
                href="/screener"
                className={buttonVariants({ variant: "secondary" })}
              >
                布林下軌選股
              </Link>
              <Button variant="outline" onClick={() => clearToken()}>
                登出
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className={buttonVariants()}>
                登入
              </Link>
              <Link
                href="/register"
                className={buttonVariants({ variant: "outline" })}
              >
                註冊
              </Link>
            </>
          )}
        </CardContent>
        <CardFooter className="text-xs text-muted-foreground">
          後端 API：{process.env.NEXT_PUBLIC_API_BASE_URL}
        </CardFooter>
      </Card>
    </main>
  );
}
