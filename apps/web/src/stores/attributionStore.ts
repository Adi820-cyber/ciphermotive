import { create } from 'zustand'
// import { attributionApi } from '@/lib/api'

interface Entity {
    id: string
    name: string
    type: 'exchange' | 'mixer' | 'whale' | 'scammer' | 'other'
    confidence: number
    address_count: number
    total_volume: number
    risk_score: number
    tags: string[]
}

interface Cluster {
    id: string
    label: string
    nodes: string[] // addresses
    edges: Array<{ from: string, to: string, value: number }>
    risk_level: 'critical' | 'high' | 'medium' | 'low'
}

interface AttributionState {
    entities: Entity[]
    clusters: Cluster[]
    selectedEntity: Entity | null
    selectedCluster: Cluster | null
    loading: boolean
    error: string | null
    
    fetchEntities: () => Promise<void>
    fetchClusters: () => Promise<void>
    selectEntity: (id: string | null) => void
    selectCluster: (id: string | null) => void
}

export const useAttributionStore = create<AttributionState>((set, get) => ({
    entities: [],
    clusters: [],
    selectedEntity: null,
    selectedCluster: null,
    loading: false,
    error: null,

    fetchEntities: async () => {
        set({ loading: true, error: null })
        try {
            // Placeholder: await attributionApi.getEntities()
            // Simulating API response for now
            const mockEntities: Entity[] = [
                { id: '1', name: 'Binance Hot Wallet', type: 'exchange', confidence: 98, address_count: 1420, total_volume: 500000, risk_score: 12, tags: ['Exchange', 'Centralized'] },
                { id: '2', name: 'Tornado.Cash Mixer', type: 'mixer', confidence: 100, address_count: 8400, total_volume: 1200000, risk_score: 85, tags: ['Mixer', 'Privacy'] },
                { id: '3', name: 'Unknown Whale #42', type: 'whale', confidence: 65, address_count: 12, total_volume: 45000, risk_score: 35, tags: ['Whale', 'Accumulator'] }
            ]
            set({ entities: mockEntities, loading: false })
        } catch (error: any) {
            set({ error: error.message, loading: false })
        }
    },

    fetchClusters: async () => {
        set({ loading: true, error: null })
        try {
            // Placeholder: await attributionApi.getClusters()
            const mockClusters: Cluster[] = [
                { 
                    id: 'c1', 
                    label: 'High-Velocity Mixer Inflow', 
                    nodes: ['0x123', '0x456', '0x789'], 
                    edges: [{ from: '0x123', to: '0x456', value: 100 }], 
                    risk_level: 'critical' 
                }
            ]
            set({ clusters: mockClusters, loading: false })
        } catch (error: any) {
            set({ error: error.message, loading: false })
        }
    },

    selectEntity: (id) => {
        set({ selectedEntity: get().entities.find(e => e.id === id) || null })
    },

    selectCluster: (id) => {
        set({ selectedCluster: get().clusters.find(c => c.id === id) || null })
    }
}))
