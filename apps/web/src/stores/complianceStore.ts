import { create } from 'zustand'

export interface SAR {
  id: string
  caseId: string
  subject: string
  status: 'DRAFT' | 'PENDING' | 'FILED' | 'ACKNOWLEDGED'
  narrative: string
  jurisdiction: string
  createdAt: string
  submittedAt?: string
}

export interface VASP {
  id: string
  name: string
  jurisdiction: string
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
  status: 'REGISTERED' | 'UNREGISTERED' | 'SANCTIONED'
  details: string
}

export interface TravelRuleRecord {
  id: string
  txHash: string
  originatorVASP: string
  beneficiaryVASP: string
  amount: string
  status: 'COMPLIANT' | 'NON_COMPLIANT' | 'PENDING'
  timestamp: string
}

interface ComplianceState {
  sars: SAR[]
  vasps: VASP[]
  travelRuleRecords: TravelRuleRecord[]
  loading: boolean
  error: string | null
  
  // Actions
  fetchComplianceData: () => Promise<void>
  createSAR: (sar: Omit<SAR, 'id' | 'status' | 'createdAt'>) => Promise<void>
  updateSARStatus: (id: string, status: SAR['status']) => Promise<void>
  verifyTravelRule: (txHash: string) => Promise<void>
  fetchVASPs: () => Promise<void>
}

export const useComplianceStore = create<ComplianceState>((set) => ({
  sars: [
    {
      id: 'SAR-2024-001',
      caseId: 'CASE-001',
      subject: 'Unusual Volume - Mixer Exit',
      status: 'FILED',
      narrative: 'Subject engaged in rapid layering through privacy protocols.',
      jurisdiction: 'US-FINCEN',
      createdAt: new Date().toISOString(),
      submittedAt: new Date().toISOString(),
    },
    {
      id: 'SAR-2024-002',
      caseId: 'CASE-005',
      subject: 'Sanctioned Entity Interaction',
      status: 'DRAFT',
      narrative: 'Address linked to OFAC SDNs.',
      jurisdiction: 'EU-AMLD',
      createdAt: new Date().toISOString(),
    }
  ],
  vasps: [
    {
      id: 'V-001',
      name: 'Coinbase Inc.',
      jurisdiction: 'USA',
      riskLevel: 'LOW',
      status: 'REGISTERED',
      details: 'Full Tier 1 compliance.'
    },
    {
      id: 'V-002',
      name: 'Binance Global',
      jurisdiction: 'Cayman Islands',
      riskLevel: 'MEDIUM',
      status: 'REGISTERED',
      details: 'Active regulatory monitoring.'
    }
  ],
  travelRuleRecords: [],
  loading: false,
  error: null,

  fetchComplianceData: async () => {
    set({ loading: true })
    try {
      // Mock API delay
      await new Promise(r => setTimeout(r, 1000))
      set({ loading: false })
    } catch (err: any) {
      set({ error: err.message, loading: false })
    }
  },

  createSAR: async (sar) => {
    const newSAR: SAR = {
      ...sar,
      id: `SAR-${Math.random().toString(36).substr(2, 9)}`,
      status: 'DRAFT',
      createdAt: new Date().toISOString(),
    }
    set((state) => ({ sars: [newSAR, ...state.sars] }))
  },

  updateSARStatus: async (id, status) => {
    set((state) => ({
      sars: state.sars.map(s => s.id === id ? { ...s, status, submittedAt: status === 'FILED' ? new Date().toISOString() : s.submittedAt } : s)
    }))
  },

  verifyTravelRule: async (_txHash) => {
    // Logic for travel rule verification
  },

  fetchVASPs: async () => {
    // Logic for VASP registry
  }
}))
