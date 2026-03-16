export interface AddressProfile {
    address: string;
    blockchain: string;
    balance: number;
    balance_usd?: number;
    tx_count: number;
    first_seen?: string;
    last_seen?: string;
    risk_score?: number;
    risk_level?: 'low' | 'medium' | 'high' | 'critical';
    entity_name?: string;
}

export interface Transaction {
    hash: string;
    blockchain: string;
    from: string;
    to: string;
    value: string;
    asset: string;
    timestamp: string;
    block_height: number;
    risk_score?: number;
}

export interface RiskDimensions {
    reputation: number;
    fraud: number;
    aml: number;
    lending: number;
}

export interface RiskScoreResponse {
    address: string;
    blockchain: string;
    score: number;
    level: string;
    dimensions: RiskDimensions;
    factors: any[];
}

export interface OsintFinding {
    id: string;
    address: string;
    blockchain: string;
    source: string;
    url?: string;
    content: string;
    confidence: number;
    discovered_at: string;
}

export interface Alert {
    id: string;
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    address: string;
    blockchain: string;
    message: string;
    tx_hash?: string;
    acknowledged: boolean;
    created_at: string;
}

export interface Case {
    id: string;
    title: string;
    description: string;
    status: 'open' | 'in_progress' | 'closed';
    priority: 'low' | 'medium' | 'high' | 'critical';
    created_at: string;
    updated_at: string;
    address_count?: number;
    note_count?: number;
}

export interface DashboardStats {
    total_addresses_tracked: number;
    open_cases: number;
    alerts_today: number;
    high_risk_addresses: number;
    total_transactions_indexed: number;
}
