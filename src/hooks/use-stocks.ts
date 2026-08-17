"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ApiResponse, TrackedStock } from "@/lib/types";

const TRACKING_KEY = ["tracking-list"];

// 取得使用者追蹤股票清單
export function useTrackingList(enabled: boolean) {
  return useQuery({
    queryKey: TRACKING_KEY,
    enabled,
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<TrackedStock[]>>(
        "/stock/trackinglist",
        { params: { contains_is_blocked: false } }
      );
      return data.result ?? [];
    },
  });
}

// 新增追蹤股票
export function useAddStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      stock_id: string;
      note?: string;
      is_blocked?: boolean;
    }) => {
      const { data } = await api.post("/stock/trackinglist", input);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: TRACKING_KEY }),
  });
}

// 刪除追蹤股票
export function useDeleteStock() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (stock_id: string) => {
      const { data } = await api.delete(`/stock/trackinglist/${stock_id}`);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: TRACKING_KEY }),
  });
}
