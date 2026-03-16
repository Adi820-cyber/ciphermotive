import { useEffect, useRef, useState } from 'react';
import { getSocket } from '@/lib/socket';

interface ThreatItem {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: string;
  description: string;
  chain: string;
  timestamp: string;
  isNew?: boolean;
}

const SEVERITY_COLORS = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#3b82f6',
};

// Seed data — so feed is never empty
const SEED_THREATS: ThreatItem[] = [
  {
    id: 'thr_001', severity: 'critical', type: 'WALLET_CLUSTER', chain: 'ETH',
    description: 'Mixer activity detected — 3 hops from flagged OFAC address',
    timestamp: new Date(Date.now() - 120000).toISOString(),
  },
  {
    id: 'thr_002', severity: 'high', type: 'BRIDGE_ABUSE', chain: 'BTC',
    description: 'Cross-chain bridge exploit pattern — layering via 7 addresses',
    timestamp: new Date(Date.now() - 340000).toISOString(),
  },
  {
    id: 'thr_003', severity: 'critical', type: 'DARKMARKET_LINK', chain: 'SOL',
    description: 'Direct fund flow to known darknet marketplace cluster',
    timestamp: new Date(Date.now() - 600000).toISOString(),
  },
  {
    id: 'thr_004', severity: 'medium', type: 'RAPID_CYCLING', chain: 'ETH',
    description: 'Rapid cycling through 12 intermediary wallets in 4 minutes',
    timestamp: new Date(Date.now() - 900000).toISOString(),
  },
  {
    id: 'thr_005', severity: 'high', type: 'SANCTIONS_PROXIMITY', chain: 'BTC',
    description: '2nd-degree proximity to OFAC-sanctioned North Korean cluster',
    timestamp: new Date(Date.now() - 1200000).toISOString(),
  },
  {
    id: 'thr_006', severity: 'low', type: 'UNUSUAL_VOLUME', chain: 'SOL',
    description: 'Unusual transaction volume spike — 400% above 30-day baseline',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 'thr_007', severity: 'critical', type: 'RUG_PULL_PATTERN', chain: 'ETH',
    description: 'LP drain pattern detected — contract matches 3 prior rug pulls',
    timestamp: new Date(Date.now() - 2400000).toISOString(),
  },
  {
    id: 'thr_008', severity: 'high', type: 'FLASH_LOAN', chain: 'ETH',
    description: 'Flash loan attack signature in mempool — $2.4M at risk',
    timestamp: new Date(Date.now() - 3000000).toISOString(),
  },
];

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  return `${Math.floor(diff / 3600000)}h ago`;
}

export default function ThreatFeed() {
  const [threats, setThreats] = useState<ThreatItem[]>(SEED_THREATS);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const socket = getSocket();
    socket.emit('subscribe_feed', { feed: 'threats' });

    socket.on('new_alert', (alert: ThreatItem) => {
      setThreats(prev => [{ ...alert, isNew: true }, ...prev].slice(0, 50));
      // Scroll to top on new item
      if (listRef.current) {
        listRef.current.scrollTop = 0;
      }
    });

    // Simulate incoming threats every 8-15s for demo
    const simulateInterval = setInterval(() => {
      const simulatedThreats = [
        { type: 'MIXER_ACTIVITY', chain: 'BTC', severity: 'critical' as const,
          description: `Tumbler service detected — ${Math.floor(Math.random() * 50 + 5)} hops identified` },
        { type: 'EXCHANGE_DEPOSIT', chain: 'ETH', severity: 'high' as const,
          description: `Flagged wallet depositing to unregulated exchange cluster` },
        { type: 'NOVEL_PATTERN', chain: 'SOL', severity: 'medium' as const,
          description: `New evasion pattern detected — first occurrence in 30 days` },
      ];
      const pick = simulatedThreats[Math.floor(Math.random() * simulatedThreats.length)];
      const newThreat: ThreatItem = {
        id: `thr_${Date.now()}`,
        ...pick,
        timestamp: new Date().toISOString(),
        isNew: true,
      };
      setThreats(prev => [newThreat, ...prev].slice(0, 50));
    }, Math.random() * 7000 + 8000);

    return () => {
      socket.off('new_alert');
      clearInterval(simulateInterval);
    };
  }, []);

  return (
    <div
      ref={listRef}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        maxHeight: 340,
        overflowY: 'auto',
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(255,255,255,0.08) transparent',
      }}
    >
      {threats.map((threat) => (
        <div
          key={threat.id}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            padding: '8px 10px',
            borderRadius: 6,
            background: threat.isNew
              ? `rgba(${threat.severity === 'critical' ? '239,68,68' : '249,115,22'}, 0.06)`
              : 'rgba(255,255,255,0.02)',
            border: `1px solid ${threat.isNew ? SEVERITY_COLORS[threat.severity] + '30' : 'rgba(255,255,255,0.04)'}`,
            transition: 'all 0.4s ease',
            cursor: 'pointer',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.04)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLDivElement).style.background = 
              threat.isNew ? `rgba(239,68,68,0.06)` : 'rgba(255,255,255,0.02)';
          }}
        >
          {/* Severity indicator */}
          <div style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: SEVERITY_COLORS[threat.severity],
            flexShrink: 0,
            marginTop: 5,
            boxShadow: `0 0 6px ${SEVERITY_COLORS[threat.severity]}`,
          }} />

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ 
              fontSize: 11,
              fontWeight: 600,
              color: '#e2e8f0',
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {threat.description}
            </div>
            <div style={{
              display: 'flex',
              gap: 8,
              marginTop: 3,
              fontSize: 9,
              letterSpacing: '0.08em',
              color: '#4a5568',
            }}>
              <span style={{ color: '#10b981' }}>{threat.type}</span>
              <span>•</span>
              <span style={{ color: '#6366f1' }}>{threat.chain}</span>
              <span>•</span>
              <span>{timeAgo(threat.timestamp)}</span>
            </div>
          </div>

          {/* Severity badge */}
          <div style={{
            fontSize: 8,
            fontWeight: 700,
            letterSpacing: '0.1em',
            padding: '2px 5px',
            borderRadius: 3,
            border: `1px solid ${SEVERITY_COLORS[threat.severity]}40`,
            color: SEVERITY_COLORS[threat.severity],
            flexShrink: 0,
            textTransform: 'uppercase',
          }}>
            {threat.severity}
          </div>
        </div>
      ))}
    </div>
  );
}
