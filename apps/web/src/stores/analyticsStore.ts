import { create } from 'zustand'
import { analyticsApi } from '../lib/api'

interface RiskData {
    level: string;
    count: number;
    color: string;
}

interface TrendData {
    timestamp: string;
    critical: number;
    high: number;
    medium: number;
    low: number;
}

interface ActivityData {
    blockchain: string;
    volume: number;
    active_addresses: number;
}

interface AnalyticsState {
    riskDistribution: RiskData[];
    alertTrends: TrendData[];
    caseMetrics: any | null;
    blockchainActivity: ActivityData[];
    topAddresses: any[];
    complianceMetrics: any | null;
    loading: boolean;
    error: string | null;
    dateRange: { start: string; end: string } | null;
    
    fetchAnalyticsData: () => Promise<void>;
    setDateRange: (range: { start: string; end: string } | null) => void;
}

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
    riskDistribution: [],
    alertTrends: [],
    caseMetrics: null,
    blockchainActivity: [],
    topAddresses: [],
    complianceMetrics: null,
    loading: false,
    error: null,
    dateRange: null,

    fetchAnalyticsData: async () => {
        set({ loading: true, error: null })
        try {
            const [riskRes, trendsRes, casesRes, activityRes, topRes, complianceRes] = await Promise.all([
                analyticsApi.getRiskDistribution(),
                analyticsApi.getAlertTrends(),
                analyticsApi.getCaseMetrics(),
                analyticsApi.getBlockchainActivity(),
                analyticsApi.getTopAddresses(),
                analyticsApi.getComplianceMetrics()
            ])

            set({
                riskDistribution: riskRes.data,
                alertTrends: trendsRes.data,
                caseMetrics: casesRes.data,
                blockchainActivity: activityRes.data,
                topAddresses: topRes.data,
                complianceMetrics: complianceRes.data,
                loading: false
            })
        } catch (err: any) {
            set({ error: err.message, loading: false })
            console.error('[AnalyticsStore] Fetch failed:', err)
        }
    },

    setDateRange: (range) => {
        set({ dateRange: range })
        get().fetchAnalyticsData()
    }
}))
