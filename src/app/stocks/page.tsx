"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";

import { useAuthStore } from "@/store/auth";
import {
  useTrackingList,
  useAddStock,
  useDeleteStock,
} from "@/hooks/use-stocks";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const addSchema = z.object({
  stock_id: z.string().min(1, "請輸入股票代號"),
  note: z.string().optional(),
});
type AddValues = z.infer<typeof addSchema>;

export default function StocksPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const token = useAuthStore((s) => s.token);
  const clearToken = useAuthStore((s) => s.clearToken);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (mounted && !token) router.replace("/login");
  }, [mounted, token, router]);

  const enabled = mounted && !!token;
  const { data: stocks, isLoading, isError } = useTrackingList(enabled);
  const addStock = useAddStock();
  const deleteStock = useDeleteStock();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddValues>({ resolver: zodResolver(addSchema) });

  const onAdd = (values: AddValues) => {
    addStock.mutate(
      { stock_id: values.stock_id, note: values.note ?? "", is_blocked: false },
      {
        onSuccess: () => {
          toast.success("已新增追蹤");
          reset();
        },
        onError: () => toast.error("新增失敗（代號可能已存在）"),
      }
    );
  };

  const onDelete = (stockId: string) => {
    deleteStock.mutate(stockId, {
      onSuccess: () => toast.success("已刪除"),
      onError: () => toast.error("刪除失敗"),
    });
  };

  // 未登入時不渲染內容（等 redirect）
  if (!mounted || !token) return null;

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">📈 我的追蹤清單</h1>
        <div className="flex items-center gap-2">
          <Link
            href="/screener"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            布林下軌選股
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              clearToken();
              router.push("/login");
            }}
          >
            登出
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">新增追蹤股票</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onAdd)}
            className="flex flex-col gap-3 sm:flex-row sm:items-start"
          >
            <div className="flex-1 space-y-1">
              <Input placeholder="股票代號（例：2330）" {...register("stock_id")} />
              {errors.stock_id && (
                <p className="text-sm text-destructive">
                  {errors.stock_id.message}
                </p>
              )}
            </div>
            <div className="flex-1">
              <Input placeholder="備註（選填）" {...register("note")} />
            </div>
            <Button type="submit" disabled={addStock.isPending}>
              {addStock.isPending ? "新增中…" : "新增"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          {isLoading && (
            <p className="py-8 text-center text-muted-foreground">載入中…</p>
          )}
          {isError && (
            <p className="py-8 text-center text-destructive">
              載入失敗，請確認已登入或稍後再試。
            </p>
          )}
          {!isLoading && !isError && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>股票代號</TableHead>
                  <TableHead>名稱</TableHead>
                  <TableHead>備註</TableHead>
                  <TableHead>狀態</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(stocks ?? []).length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-8 text-center text-muted-foreground"
                    >
                      尚無追蹤股票，從上方新增一檔吧。
                    </TableCell>
                  </TableRow>
                ) : (
                  (stocks ?? []).map((stock) => (
                    <TableRow key={stock.stock_id}>
                      <TableCell className="font-medium">
                        {stock.stock_id}
                      </TableCell>
                      <TableCell>{stock.name || "—"}</TableCell>
                      <TableCell>{stock.note || "—"}</TableCell>
                      <TableCell>
                        {stock.is_blocked ? (
                          <Badge variant="destructive">已封鎖</Badge>
                        ) : (
                          <Badge variant="secondary">追蹤中</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDelete(stock.stock_id)}
                          disabled={deleteStock.isPending}
                        >
                          刪除
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
