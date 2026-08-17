// 後端統一回應格式：ResponseDTO
export interface ApiResponse<T> {
  status: string;
  result: T;
  success: boolean;
}

export interface AuthResult {
  user_id?: number;
  user_account?: string;
  username?: string;
  email?: string;
  token: string;
}

// 使用者追蹤的股票（後端已移除 index / user_id）
export interface TrackedStock {
  stock_id: string;
  note: string | null;
  updated_at: string | null;
  is_blocked: boolean | null;
}
