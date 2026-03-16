import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useEffect, useState } from 'react';

// Seed data — replace with API call once confirmed working
function generateSeedData(points = 30) {
  return Array.from({ length: points }, (_, i) => ({
    time: `${String(i).padStart(2, '0')}:00`,
    btc: Math.floor(800 + Math.random() * 2400 + (i < 10 ? i * 80 : 800 - i * 20)),
    eth: Math.floor(200 + Math.random() * 600),
    sol: Math.floor(60 + Math.random() * 180),
  }));
}

interface PulseDataPoint {
  time: string;
  btc: number;
  eth: number;
  sol: number;
}

interface ForensicsPulseChartProps {
  data?: PulseDataPoint[];
  loading?: boolean;
}

export default function ForensicsPulseChart({ 
  data, 
  loading = false 
}: ForensicsPulseChartProps) {
  const [chartData, setChartData] = useState<PulseDataPoint[]>([]);

  useEffect(() => {
    // Use provided data or fall back to seeded data
    if (data && data.length > 0) {
      setChartData(data);
    } else {
      // Seed with realistic fake data so chart always renders
      setChartData(generateSeedData(30));
    }
  }, [data]);

  // Simulate real-time ticks (remove when real Socket.IO data comes in)
  useEffect(() => {
    if (data && data.length > 0) return; // Real data present, skip simulation
    
    const interval = setInterval(() => {
      setChartData(prev => {
        const newPoint: PulseDataPoint = {
          time: new Date().toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit', 
            hour12: false 
          }),
          btc: Math.floor(800 + Math.random() * 2000),
          eth: Math.floor(200 + Math.random() * 500),
          sol: Math.floor(60 + Math.random() * 150),
        };
        return [...prev.slice(-29), newPoint];
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [data]);

  if (loading) {
    return (
      <div className="pulse-chart-skeleton" style={{
        height: 280,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#4a5568',
        fontSize: 12,
        letterSpacing: '0.1em'
      }}>
        LOADING FORENSICS DATA...
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: 280 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart 
          data={chartData} 
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            {/* BTC gradient — orange */}
            <linearGradient id="btcGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#f97316" stopOpacity={0.02} />
            </linearGradient>
            {/* ETH gradient — blue */}
            <linearGradient id="ethGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
            </linearGradient>
            {/* SOL gradient — purple */}
            <linearGradient id="solGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#a855f7" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#a855f7" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke="rgba(255,255,255,0.04)" 
            vertical={false} 
          />
          <XAxis 
            dataKey="time" 
            tick={{ fill: '#4a5568', fontSize: 10 }} 
            axisLine={false} 
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis 
            tick={{ fill: '#4a5568', fontSize: 10 }} 
            axisLine={false} 
            tickLine={false} 
          />
          <Tooltip
            contentStyle={{
              background: '#0d1117',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 6,
              fontSize: 11,
              color: '#e2e8f0',
            }}
            itemStyle={{ padding: '2px 0' }}
          />

          {/* SOL — bottom layer */}
          <Area
            type="monotone"
            dataKey="sol"
            stroke="#a855f7"
            strokeWidth={1.5}
            fill="url(#solGrad)"
            dot={false}
            activeDot={{ r: 4, fill: '#a855f7', strokeWidth: 0 }}
            name="SOL"
          />
          {/* ETH — middle layer */}
          <Area
            type="monotone"
            dataKey="eth"
            stroke="#3b82f6"
            strokeWidth={1.5}
            fill="url(#ethGrad)"
            dot={false}
            activeDot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }}
            name="ETH"
          />
          {/* BTC — top layer, most prominent */}
          <Area
            type="monotone"
            dataKey="btc"
            stroke="#f97316"
            strokeWidth={2}
            fill="url(#btcGrad)"
            dot={false}
            activeDot={{ r: 5, fill: '#f97316', strokeWidth: 0 }}
            name="BTC"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
