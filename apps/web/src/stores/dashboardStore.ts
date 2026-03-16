import { create } from 'zustand'
import { api } from '../lib/api'
import { wsManager } from '../lib/wsManager'

interface DashboardState {
    kpis: any | null;
    recentAlerts: any[];
    loading: boolean;
    error: string | null;
    fetchDashboardData: () => Promise<void>;
    subscribeToAlerts: () => () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
    kpis: null,
    recentAlerts: [],
    loading: false,
    error: null,

    fetchDashboardData: async () => {
        set({ loading: true, error: null })
        try {
            const [kpisRes, alertsRes] = await Promise.all([
                api.get('/analytics/dashboard'),
                api.get('/alerts', { params: { limit: 10 } })
            ])
            const alertsPayload = alertsRes.data
            const recentAlerts = Array.isArray(alertsPayload)
                ? alertsPayload
                : (alertsPayload.alerts || [])
            set({ kpis: kpisRes.data, recentAlerts, loading: false })
        } catch (err: any) {
            set({ error: err.message, loading: false })
        }
    },

    subscribeToAlerts: () => {
        const handleNewAlert = (data: any) => {
            set((state) => ({
                recentAlerts: [data, ...state.recentAlerts].slice(0, 10),
                kpis: state.kpis ? { ...state.kpis, alerts_today: (state.kpis.alerts_today || 0) + 1 } : null
            }))
        }
        wsManager.on('/alerts', 'alert_new', handleNewAlert)
        return () => wsManager.off('/alerts', 'alert_new', handleNewAlert)
    }
}))
