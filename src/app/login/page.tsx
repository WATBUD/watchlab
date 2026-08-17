"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";

import { useLogin } from "@/hooks/use-auth";
import { useAuthStore } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const schema = z.object({
  user_account: z.string().min(1, "請輸入帳號"),
  password: z.string().min(1, "請輸入密碼"),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();
  const setAuth = useAuthStore((s) => s.setAuth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = (values: FormValues) => {
    login.mutate(values, {
      onSuccess: (data) => {
        if (data.success && data.result?.token) {
          setAuth(data.result.token);
          toast.success("登入成功");
          router.push("/stocks");
        } else {
          toast.error(data.status || "登入失敗");
        }
      },
      onError: () => toast.error("登入失敗，請稍後再試"),
    });
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center p-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>登入</CardTitle>
          <CardDescription>使用你的帳號密碼登入</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="user_account">帳號</Label>
              <Input id="user_account" {...register("user_account")} />
              {errors.user_account && (
                <p className="text-sm text-destructive">
                  {errors.user_account.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密碼</Label>
              <Input id="password" type="password" {...register("password")} />
              {errors.password && (
                <p className="text-sm text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
          </CardContent>
          <CardFooter className="mt-4 flex flex-col gap-3">
            <Button type="submit" className="w-full" disabled={login.isPending}>
              {login.isPending ? "登入中…" : "登入"}
            </Button>
            <p className="text-sm text-muted-foreground">
              還沒有帳號？{" "}
              <Link href="/register" className="underline">
                註冊
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
