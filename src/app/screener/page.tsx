"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Heart } from "lucide-react";

import { cn } from "@/lib/utils";
import type { BollingerTouchItem } from "@/lib/types";

import { useAuthStore } from "@/store/auth";
import {
  useBollingerLowerTouch,
  useTrackingList,
  useAddStock,
  useDeleteStock,
} from "@/hooks/use-stocks";
import { Button, buttonVariants } from "@/components/ui/button";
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

// "20260817" -> "2026-08-17"
function fmtDate(yyyymmdd?: string) {
  if (!yyyymmdd || yyyymmdd.length !== 8) return yyyymmdd ?? "—";
  return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;
}

type SortKey = keyof Pick<
  BollingerTouchItem,
  "stock_id" | "name" | "close" | "lower_band" | "ma" | "distance_pct"
>;
type SortDir = "asc" | "desc";
const STRING_KEYS: SortKey[] = ["stock_id", "name"];

// Clickable, sort-aware column header.
function SortHeader({
  label,
  columnKey,
  sortKey,
  sortDir,
  onSort,
  align = "left",
}: {
  label: string;
  columnKey: SortKey;
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (k: SortKey) => void;
  align?: "left" | "right";
}) {
  const active = sortKey === columnKey;
  return (
    <TableHead className={align === "right" ? "text-right" : undefined}>
      <button
        type="button"
        onClick={() => onSort(columnKey)}
        className={cn(
          "inline-flex items-center gap-1 hover:text-foreground",
          align === "right" && "w-full justify-end",
          active && "font-medium text-foreground"
        )}
      >
        {label}
        <span className="text-xs text-muted-foreground">
          {active ? (sortDir === "asc" ? "▲" : "▼") : "↕"}
        </span>
      </button>
    </TableHead>
  );
}

export default function ScreenerPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const token = useAuthStore((s) => s.token);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (mounted && !token) router.replace("/login");
  }, [mounted, token, router]);

  const enabled = mounted && !!token;
  const { data, isLoading, isError, error, refetch, isFetching } =
    useBollingerLowerTouch(enabled, { period: 20, k: 2 });

  // 我的觀察名單（用來判斷愛心是否已收藏）
  const { data: tracked } = useTrackingList(enabled);
  const trackedSet = useMemo(
    () => new Set((tracked ?? []).map((s) => s.stock_id)),
    [tracked]
  );
  const addStock = useAddStock();
  const deleteStock = useDeleteStock();
  const busy = addStock.isPending || deleteStock.isPending;

  // 點愛心：已收藏則移除，未收藏則加入觀察名單
  const toggleFavorite = (stockId: string) => {
    if (trackedSet.has(stockId)) {
      deleteStock.mutate(stockId, {
        onSuccess: () => toast.success(`已將 ${stockId} 移出觀察名單`),
        onError: () => toast.error("移除失敗"),
      });
    } else {
      addStock.mutate(
        { stock_id: stockId, note: "", is_blocked: false },
        {
          onSuccess: () => toast.success(`已將 ${stockId} 加入觀察名單`),
          onError: () => toast.error("加入失敗"),
        }
      );
    }
  };

  // 排序狀態（預設依乖離升冪，與後端一致）
  const [sortKey, setSortKey] = useState<SortKey>("distance_pct");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const sortedItems = useMemo(() => {
    const arr = [...(data?.items ?? [])];
    arr.sort((a, b) => {
      let cmp: number;
      if (STRING_KEYS.includes(sortKey)) {
        cmp = String(a[sortKey] ?? "").localeCompare(String(b[sortKey] ?? ""));
      } else {
        cmp = (a[sortKey] as number) - (b[sortKey] as number);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [data?.items, sortKey, sortDir]);

  if (!mounted || !token) return null;

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">📉 布林下軌選股</h1>
        <Link
          href="/stocks"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          我的追蹤清單
        </Link>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle className="text-base">
            收盤價 ≤ 布林下軌（MA20 − 2σ）
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            {isFetching ? "更新中…" : "重新整理"}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isLoading && !isError && data && (
            <p className="text-sm text-muted-foreground">
              交易日 <span className="font-medium">{fmtDate(data.trade_date)}</span>
              ｜掃描 {data.scanned} 檔，命中{" "}
              <span className="font-medium text-foreground">{data.matched}</span> 檔
              （略過 {data.skipped} 檔資料不足）
            </p>
          )}

          {isLoading && (
            <p className="py-8 text-center text-muted-foreground">計算中…</p>
          )}
          {isError && (
            <p className="py-8 text-center text-destructive">
              查詢失敗：{(error as Error)?.message || "請稍後再試"}
            </p>
          )}

          {!isLoading && !isError && data && (
            <Table>
              <TableHeader>
                <TableRow>
                  {(
                    [
                      { label: "代號", columnKey: "stock_id", align: "left" },
                      { label: "名稱", columnKey: "name", align: "left" },
                      { label: "收盤", columnKey: "close", align: "right" },
                      { label: "下軌", columnKey: "lower_band", align: "right" },
                      { label: "MA20", columnKey: "ma", align: "right" },
                      { label: "乖離", columnKey: "distance_pct", align: "right" },
                    ] as const
                  ).map((c) => (
                    <SortHeader
                      key={c.columnKey}
                      label={c.label}
                      columnKey={c.columnKey}
                      align={c.align}
                      sortKey={sortKey}
                      sortDir={sortDir}
                      onSort={toggleSort}
                    />
                  ))}
                  <TableHead className="text-center">最愛</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedItems.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-8 text-center text-muted-foreground"
                    >
                      今日沒有股票觸碰布林下軌。
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedItems.map((it) => (
                    <TableRow key={it.stock_id}>
                      <TableCell className="font-medium">{it.stock_id}</TableCell>
                      <TableCell>{it.name || "—"}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {it.close}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {it.lower_band}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {it.ma}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={it.distance_pct <= 0 ? "destructive" : "secondary"}>
                          {it.distance_pct > 0 ? "+" : ""}
                          {it.distance_pct}%
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        {(() => {
                          const faved = trackedSet.has(it.stock_id);
                          return (
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={busy}
                              aria-pressed={faved}
                              aria-label={faved ? "移出觀察名單" : "加入觀察名單"}
                              title={faved ? "移出觀察名單" : "加入觀察名單"}
                              onClick={() => toggleFavorite(it.stock_id)}
                            >
                              <Heart
                                className={cn(
                                  "h-4 w-4",
                                  faved
                                    ? "fill-red-500 text-red-500"
                                    : "text-muted-foreground"
                                )}
                              />
                            </Button>
                          );
                        })()}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        以未還原股價計算，除權息當日可能出現假觸；僅供參考，非投資建議。
      </p>
    </main>
  );
}
