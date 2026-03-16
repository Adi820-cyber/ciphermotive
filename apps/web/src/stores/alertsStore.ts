import { create } from 'zustand'
import { alertsApi } from '../lib/api'
import { wsManager } from '../lib/wsManager'
import { toast } from 'react-hot-toast'

interface Alert {
    id: string;
    type: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    message: string;
    address: string;
    created_at: string;
    status: 'unresolved' | 'acknowledged' | 'ignored';
}

interface AlertsState {
    alerts: Alert[];
    loading: boolean;
    error: string | null;
    fetchAlerts: (params?: any) => Promise<void>;
    acknowledgeAlert: (id: string) => Promise<void>;
    markAllAsRead: () => Promise<void>;
    deleteAlert: (id: string) => Promise<void>;
    subscribeToAlerts: () => () => void;
}

export const useAlertsStore = create<AlertsState>((set, get) => ({
    alerts: [],
    loading: false,
    error: null,

    fetchAlerts: async (params) => {
        set({ loading: true, error: null })
        try {
            const res = await alertsApi.list(params)
            set({ alerts: Array.isArray(res.data) ? res.data : (res.data.alerts || []), loading: false })
        } catch (err: any) {
            set({ error: err.message, loading: false })
        }
    },

    acknowledgeAlert: async (id) => {
        try {
            await alertsApi.acknowledge(id)
            set((state) => ({
                alerts: state.alerts.map((a) => a.id === id ? { ...a, status: 'acknowledged' } : a)
            }))
            toast.success('Alert acknowledged')
        } catch (err: any) {
            toast.error('Failed to acknowledge alert')
        }
    },

    markAllAsRead: async () => {
        const unreadIds = get().alerts.filter(a => a.status === 'unresolved').map(a => a.id)
        if (unreadIds.length === 0) return

        set({ loading: true })
        try {
            await Promise.all(unreadIds.map(id => alertsApi.acknowledge(id)))
            set((state) => ({
                alerts: state.alerts.map(a => ({ ...a, status: 'acknowledged' }))
            }))
            set({ loading: false })
            toast.success('All alerts acknowledged')
        } catch (err: any) {
            set({ loading: false })
            toast.error('Failed to clear alerts')
        }
    },

    deleteAlert: async (id) => {
        set((state) => ({
            alerts: state.alerts.filter((a) => a.id !== id)
        }))
        toast.success('Alert dismissed')
    },

    subscribeToAlerts: () => {
        const handler = (data: any) => {
            const newAlert = {
                ...data,
                status: data.acknowledged ? 'acknowledged' : 'unresolved'
            }
            set((state) => ({
                alerts: [newAlert, ...state.alerts].slice(0, 100)
            }))
            
            if (newAlert.severity === 'critical') {
                toast.error(`CRITICAL ALERT: ${newAlert.message}`, { duration: 5000 })
            }
        }

        wsManager.on('/alerts', 'alert_new', handler)
        return () => {
            wsManager.off('/alerts', 'alert_new', handler)
        }
    }
}))
