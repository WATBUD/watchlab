"use client";

import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ApiResponse, AuthResult } from "@/lib/types";

export interface LoginInput {
  user_account: string;
  password: string;
}

export interface RegisterInput {
  user_account: string;
  username: string;
  email: string;
  password: string;
}

// 登入：後端即使失敗也回 200 + { success:false }，成敗在 data.success 判斷
export function useLogin() {
  return useMutation({
    mutationFn: async (input: LoginInput) => {
      const { data } = await api.post<ApiResponse<AuthResult>>(
        "/user-login",
        input
      );
      return data;
    },
  });
}

// 註冊：失敗時後端回 400，axios 會 throw，於 onError 處理
export function useRegister() {
  return useMutation({
    mutationFn: async (input: RegisterInput) => {
      const { data } = await api.post<ApiResponse<AuthResult>>(
        "/register",
        input
      );
      return data;
    },
  });
}
