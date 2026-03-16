import { create } from 'zustand'
import { api } from '../lib/api'

interface AddressState {
    currentProfile: any | null;
    currentRisk: any | null;
    currentGraph: { nodes: any[], edges: any[] } | null;
    loading: boolean;
    error: string | null;
    
    fetchProfile: (blockchain: string, address: string) => Promise<void>;
    fetchTrace: (direction: string, blockchain: string, address: string, depth: number) => Promise<void>;
    clearCurrentData: () => void;
}

export const useAddressStore = create<AddressState>((set) => ({
    currentProfile: null,
    currentRisk: null,
    currentGraph: null,
    loading: false,
    error: null,

    fetchProfile: async (blockchain, address) => {
        set({ loading: true, error: null })
        try {
            const [addrRes, riskRes] = await Promise.all([
                api.get(`/addresses/${blockchain}/${address}`),
                api.get(`/risk/score/${blockchain}/${address}`)
            ])
            set({ 
                currentProfile: addrRes.data, 
                currentRisk: riskRes.data, 
                loading: false 
            })
        } catch (err: any) {
            set({ error: err.message, loading: false })
            console.error('Error fetching address profile:', err)
        }
    },

    fetchTrace: async (direction, blockchain, address, depth) => {
        set({ loading: true, error: null })
        try {
            // Note: In a production environment, this might target a specific microservice
            // For now, we assume the API client handles routing or it's a unified gateway
            const res = await api.get(`/trace/${direction}/${blockchain}/${address}`, {
                params: { depth }
            })
            set({ 
                currentGraph: res.data, 
                loading: false 
            })
        } catch (err: any) {
            set({ error: err.message, loading: false })
            console.error('Error fetching transaction trace:', err)
        }
    },

    clearCurrentData: () => set({ 
        currentProfile: null, 
        currentRisk: null, 
        currentGraph: null, 
        error: null 
    })
}))
