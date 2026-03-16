const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText} — ${path}`);
  return res.json();
}

export interface DashboardStats {
  totalEntities: number;
  entitiesPerHour: number;
  criticalAlerts: number;
  alertStatus: string;
  investigationSpaces: number;
  activeInvestigations: number;
  riskMitigation: number;
  riskStatus: string;
  networkLatencyMs: number;
}

export interface PulseDataPoint {
  timestamp: string;
  btc: number;
  eth: number;
  sol: number;
}

export interface PulseData {
  range: string;
  dataPoints: PulseDataPoint[];
}

export interface ThreatItem {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  type: string;
  description: string;
  timestamp: string;
  chain: string;
  txHash?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

// ── Dashboard Stats ───────────────────────────────────────────────────────────
export const dashboardApi = {
  getStats: () => apiFetch<DashboardStats>('/api/v1/dashboard/stats'),
  getForensicsPulse: (range: '1h'|'24h'|'7d' = '24h') =>
    apiFetch<PulseData>(`/api/v1/dashboard/pulse?range=${range}`),
  getThreatFeed: () => apiFetch<ThreatItem[]>('/api/v1/intelligence/threats'),
  getGeoPropagation: () => apiFetch<any>('/api/v1/analytics/geo-propagation'),
};

// ── Cases ─────────────────────────────────────────────────────────────────────
export const casesApi = {
  list: (page = 1, limit = 20) =>
    apiFetch<PaginatedResponse<any>>(`/api/v1/cases?page=${page}&limit=${limit}`),
  get: (id: string) => apiFetch<any>(`/api/v1/cases/${id}`),
};
