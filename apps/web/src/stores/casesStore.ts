import { create } from 'zustand'
import { toast } from 'react-hot-toast'
import { casesApi, api } from '../lib/api'

interface CasesState {
    cases: any[];
    currentCase: any | null;
    filters: Record<string, any>;
    loading: boolean;
    error: string | null;
    
    fetchCases: () => Promise<void>;
    fetchCase: (id: string) => Promise<void>;
    createCase: (data: { title: string; description: string }) => Promise<void>;
    updateCase: (id: string, data: any) => Promise<void>;
    deleteCase: (id: string) => Promise<void>;
    addAddressToCase: (caseId: string, blockchain: string, address: string) => Promise<void>;
    setFilters: (filters: Record<string, any>) => void;
}

export const useCasesStore = create<CasesState>((set, get) => ({
    cases: [],
    currentCase: null,
    filters: {},
    loading: false,
    error: null,

    fetchCases: async () => {
        set({ loading: true, error: null })
        try {
            const res = await casesApi.list(get().filters)
            set({ cases: Array.isArray(res.data) ? res.data : (res.data.cases || []), loading: false })
        } catch (err: any) {
            set({ error: err.message, loading: false })
            toast.error('Failed to fetch cases')
        }
    },

    fetchCase: async (id) => {
        set({ loading: true, error: null })
        try {
            const res = await casesApi.get(id)
            set({ currentCase: res.data, loading: false })
        } catch (err: any) {
            set({ error: err.message, loading: false })
            toast.error('Failed to load case details')
        }
    },

    createCase: async (data) => {
        set({ loading: true })
        try {
            await casesApi.create(data)
            await get().fetchCases()
            set({ loading: false })
            toast.success('Case created successfully')
        } catch (err: any) {
            set({ loading: false })
            toast.error('Failed to create case')
        }
    },

    updateCase: async (id, data) => {
        set({ loading: true })
        try {
            await casesApi.update(id, data)
            await get().fetchCases()
            if (get().currentCase?.id === id) await get().fetchCase(id)
            set({ loading: false })
            toast.success('Case updated')
        } catch (err: any) {
            set({ loading: false })
            toast.error('Failed to update case')
        }
    },

    deleteCase: async (id) => {
        if (!confirm('Are you sure you want to delete this case? This action cannot be undone.')) return
        set({ loading: true })
        try {
            await casesApi.delete(id)
            await get().fetchCases()
            set({ loading: false })
            toast.success('Case deleted')
        } catch (err: any) {
            set({ loading: false })
            toast.error('Failed to delete case')
        }
    },

    addAddressToCase: async (caseId, blockchain, address) => {
        set({ loading: true })
        try {
            await api.post(`/cases/${caseId}/addresses`, { blockchain, address })
            if (get().currentCase?.id === caseId) await get().fetchCase(caseId)
            set({ loading: false })
            toast.success('Address linked to investigation')
        } catch (err: any) {
            set({ loading: false })
            toast.error('Failed to link address')
        }
    },

    setFilters: (filters) => set({ filters }),
}))
