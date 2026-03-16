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
export interface Case {
    id: string;
    title: string;
    description: string;
    status: 'open' | 'in_progress' | 'closed';
    priority: 'low' | 'medium' | 'high' | 'critical';
    created_at: string;
    updated_at: string;
}
