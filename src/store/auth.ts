"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  token: string | null;
  username: string | null;
  setAuth: (token: string, username?: string | null) => void;
  clearToken: () => void;
}

// token 持久化在 localStorage，重新整理仍保持登入
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      username: null,
      setAuth: (token, username = null) => set({ token, username }),
      clearToken: () => set({ token: null, username: null }),
    }),
    { name: "stock-auth" }
  )
);
