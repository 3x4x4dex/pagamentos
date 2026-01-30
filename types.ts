
export interface ClientData {
  id: string | number;
  user?: string;
  rus?: number;
  job?: string;
  total_wealth: number;
}

export interface WithdrawRequest {
  id: number;
  amount: number;
  pix_key: string;
  status: 'pending' | 'approved' | 'denied';
  created_at?: string;
}

export interface EconomicReport {
  summary: string;
  topTrend: string;
  inequalityScore: string;
}
