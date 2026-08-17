"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { AxiosError } from "axios";

import { useRegister } from "@/hooks/use-auth";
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
  user_account: z.string().min(3, "帳號至少 3 個字元").max(100),
  username: z.string().min(1, "請輸入名稱").max(50),
  email: z.string().email("請輸入有效的 Email"),
  password: z.string().min(6, "密碼至少 6 個字元"),
});
type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const registerMutation = useRegister();
  const setAuth = useAuthStore((s) => s.setAuth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = (values: FormValues) => {
    registerMutation.mutate(values, {
      onSuccess: (data) => {
        if (data.success && data.result?.token) {
          setAuth(data.result.token, data.result.username ?? null);
          toast.success("註冊成功");
          router.push("/stocks");
        } else {
          toast.error(data.status || "註冊失敗");
        }
      },
      onError: (err) => {
        const axiosErr = err as AxiosError<{ status?: string; error?: string }>;
        const msg =
          axiosErr.response?.data?.status ||
          axiosErr.response?.data?.error ||
          "註冊失敗";
        toast.error(msg);
      },
    });
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center p-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>註冊</CardTitle>
          <CardDescription>建立一個新帳號</CardDescription>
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
              <Label htmlFor="username">名稱</Label>
              <Input id="username" {...register("username")} />
              {errors.username && (
                <p className="text-sm text-destructive">
                  {errors.username.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email && (
                <p className="text-sm text-destructive">
                  {errors.email.message}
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
            <Button
              type="submit"
              className="w-full"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? "註冊中…" : "註冊"}
            </Button>
            <p className="text-sm text-muted-foreground">
              已經有帳號？{" "}
              <Link href="/login" className="underline">
                登入
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
