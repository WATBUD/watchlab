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
  name: string | null;
  note: string | null;
  updated_at: string | null;
  is_blocked: boolean | null;
}

// 觸碰布林下軌的單檔結果
export interface BollingerTouchItem {
  stock_id: string;
  name: string | null;
  close: number;
  ma: number;
  lower_band: number;
  distance_pct: number; // (close - lower)/lower * 100，負值代表在下軌之下
}

// GET /stock/bollinger-lower-band-touch 的 result
export interface BollingerTouchResult {
  trade_date: string; // YYYYMMDD
  period: number;
  k: number;
  scanned: number;
  skipped: number;
  matched: number;
  items: BollingerTouchItem[];
}
