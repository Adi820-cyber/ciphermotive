import { useEffect, useState, useCallback } from 'react'
import { Activity, ShieldAlert, Users, Network, Globe, Zap, Clock, ShieldCheck, BarChart3, ArrowUpRight } from 'lucide-react'
import { DashboardSkeleton } from '@/components/ui/DashboardSkeleton'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { cn } from '@/lib/utils'
import ForensicsPulseChart from '@/components/dashboard/ForensicsPulseChart'
import GeoPropagationMap from '@/components/dashboard/GeoPropagationMap'
import ThreatFeed from '@/components/dashboard/ThreatFeed'
import { dashboardApi, type DashboardStats, type PulseDataPoint, type ThreatItem } from '@/services/api'
import { getSocket } from '@/lib/socket'

export function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [pulseData, setPulseData] = useState<PulseDataPoint[]>([])
    const [threats, setThreats] = useState<ThreatItem[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const loadDashboard = useCallback(async () => {
        try {
            const [statsData, pulse, threatFeed] = await Promise.all([
                dashboardApi.getStats(),
                dashboardApi.getForensicsPulse('24h'),
                dashboardApi.getThreatFeed(),
            ])
            setStats(statsData)
            setPulseData(pulse.dataPoints)
            setThreats(threatFeed)
            setError(null)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load dashboard')
            console.error('[Dashboard] Load error:', err)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        loadDashboard()

        const socket = getSocket()
        socket.emit('subscribe_feed', { feed: 'dashboard' })

        socket.on('stats_update', (data: Partial<DashboardStats>) => {
            setStats(prev => prev ? { ...prev, ...data } : null)
        })

        socket.on('new_alert', (alert: ThreatItem) => {
            setThreats(prev => [alert, ...prev].slice(0, 50))
            setStats(prev => prev 
                ? { ...prev, criticalAlerts: prev.criticalAlerts + 1 } 
                : null
            )
        })

        socket.on('pulse_tick', (point: PulseDataPoint) => {
            setPulseData(prev => [...prev.slice(-99), point])
        })

        const interval = setInterval(loadDashboard, 30000)

        return () => {
            socket.off('stats_update')
            socket.off('new_alert')
            socket.off('pulse_tick')
            clearInterval(interval)
        }
    }, [loadDashboard])

    if (loading && !stats) {
        return <DashboardSkeleton />
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                <ShieldAlert className="h-12 w-12 text-red-500 mb-4" />
                <h2 className="text-xl font-black text-white uppercase tracking-widest">Initialization Error</h2>
                <p className="text-slate-500 mt-2 mb-6">{error}</p>
                <button 
                    onClick={loadDashboard}
                    className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all"
                >
                    Retry Connection
                </button>
            </div>
        )
    }

    return (
        <ErrorBoundary>
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Command Center Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-6">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.2em]">Forensic Node: Active</span>
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter text-white">COMMAND CENTER</h1>
                        <p className="text-slate-500 text-sm font-medium pr-10">CypherMotive Multi-Chain Intelligence Node v4.2</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Network Latency</span>
                            <span className="text-white font-mono text-sm leading-none mt-1">{stats?.networkLatencyMs ?? 0}ms <span className="text-emerald-500 text-[10px]">AVG</span></span>
                        </div>
                        <div className="h-10 w-px bg-slate-800 mx-2" />
                        <button className="h-10 px-4 bg-brand-500/10 border border-brand-500/20 rounded-lg text-brand-400 hover:bg-brand-500/20 transition-all font-bold text-[10px] uppercase tracking-widest">
                            Sync Registry
                        </button>
                    </div>
                </div>

                {/* Holographic Stats */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <HoloStat 
                        label="Total Entities" 
                        value={stats?.totalEntities.toLocaleString() ?? "0"} 
                        icon={<Network className="h-4 w-4" />} 
                        glow="from-brand-500/20"
                        trend={`+${stats?.entitiesPerHour ?? 0}M/hr`}
                    />
                    <HoloStat 
                        label="Critical Alerts" 
                        value={stats?.criticalAlerts ?? 0} 
                        icon={<ShieldAlert className="h-4 w-4" />} 
                        glow="from-red-500/20"
                        trend={stats?.alertStatus ?? "Stable"}
                        active={stats?.alertStatus === 'Pulsing' || stats?.alertStatus === 'Critical'}
                    />
                    <HoloStat 
                        label="Investigation Space" 
                        value={stats?.investigationSpaces ?? 0} 
                        icon={<Users className="h-4 w-4" />} 
                        glow="from-blue-500/20"
                        trend={`${stats?.activeInvestigations ?? 0} Active`}
                    />
                    <HoloStat 
                        label="Risk Mitigation" 
                        value={`${stats?.riskMitigation ?? 0}%`} 
                        icon={<ShieldCheck className="h-4 w-4" />} 
                        glow="from-emerald-500/20"
                        trend={stats?.riskStatus ?? "Stable"}
                    />
                </div>

                {/* Main Dashboard Grid */}
                <div className="grid gap-6 lg:grid-cols-12">
                    {/* Multi-Chain Pulse */}
                    <div className="glass-card lg:col-span-8 p-6 overflow-hidden relative group">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                    <Zap className="h-4 w-4 text-brand-400" />
                                    Global Forensics Pulse
                                </h3>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Real-time Fund propagation across protocols</p>
                            </div>
                            <div className="flex gap-4">
                                <LegendItem color="#f97316" label="BTC" />
                                <LegendItem color="#3b82f6" label="ETH" />
                                <LegendItem color="#a855f7" label="SOL" />
                            </div>
                        </div>
                        
                        <div className="w-full">
                            <ForensicsPulseChart data={pulseData} loading={loading} />
                        </div>
                    </div>

                    {/* Threat Intel / Recent Alerts */}
                    <div className="glass-card lg:col-span-4 p-6 overflow-hidden">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                <ShieldAlert className="h-4 w-4 text-red-500" />
                                Threat Intelligence
                            </h3>
                            <button className="text-[10px] font-bold text-brand-400 hover:underline uppercase tracking-widest">Global Feed</button>
                        </div>
                        <div className="space-y-4">
                            <ThreatFeed />
                        </div>
                    </div>

                    {/* Heatmap / Fund Flow Density */}
                    <div className="glass-card lg:col-span-7 p-6 overflow-hidden bg-slate-900/40">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                <Globe className="h-4 w-4 text-emerald-500" />
                                Geopolitical Propagation Density
                            </h3>
                            <div className="flex gap-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                <div className="h-1.5 w-1.5 rounded-full bg-slate-700" />
                            </div>
                        </div>
                        <div className="w-full">
                            <GeoPropagationMap />
                        </div>
                    </div>

                    {/* Operational Metrics */}
                    <div className="glass-card lg:col-span-5 p-6">
                         <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                <BarChart3 className="h-4 w-4 text-brand-500" />
                                Operational Throughput
                            </h3>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <MetricBox label="API Stability" value="99.98%" color="text-emerald-500" />
                            <MetricBox label="Queue depth" value="0.04ms" color="text-brand-400" />
                            <MetricBox label="Ingestion" value={`${(stats?.entitiesPerHour ?? 0) * 12}k/s`} color="text-white" />
                            <MetricBox label="Trace Load" value="Optimal" color="text-emerald-400" />
                        </div>
                        <div className="mt-6 pt-6 border-t border-slate-800/50 space-y-3">
                            <div className="flex justify-between items-center text-[10px] font-bold">
                                <span className="text-slate-500 uppercase">System Integrity</span>
                                <span className="text-white tracking-widest">EAL4+ CERTIFIED</span>
                            </div>
                            <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 w-[94%]" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    )
}

function HoloStat({ label, value, icon, glow, trend, active }: { label: string, value: any, icon: any, glow: string, trend?: string, active?: boolean }) {
    return (
        <div className={cn(
            "relative overflow-hidden glass-card p-5 group transition-all duration-500 hover:scale-[1.02]",
            active && "border-brand-500/30 ring-1 ring-brand-500/20"
        )}>
            <div className={cn("absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br opacity-[0.03] group-hover:opacity-[0.08] blur-2xl transition-opacity", glow)} />
            <div className="flex items-start justify-between">
                <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">{label}</span>
                    <div className="text-2xl font-black text-white tracking-tighter mb-1">{value}</div>
                    {trend && (
                        <span className="text-[10px] font-bold text-slate-400 opacity-60 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {trend}
                        </span>
                    )}
                </div>
                <div className="h-10 w-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-white group-hover:border-slate-700 transition-all">
                    {icon}
                </div>
            </div>
        </div>
    )
}

function LegendItem({ color, label }: { color: string, label: string }) {
    return (
        <div className="flex items-center gap-1.5">
            <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-[10px] font-bold text-slate-500 tracking-widest">{label}</span>
        </div>
    )
}

function ThreatItem({ threat }: { threat: ThreatItem }) {
    return (
        <div className="group flex items-center p-3 rounded-lg border border-slate-800/50 bg-slate-900/30 hover:bg-slate-800/50 hover:border-slate-700 transition-all cursor-pointer">
            <div className={cn(
                "p-2 rounded-md mr-3",
                threat.severity === 'critical' ? 'bg-red-500/10 text-red-500' : 
                threat.severity === 'high' ? 'bg-orange-500/10 text-orange-500' :
                'bg-brand-500/10 text-brand-400'
            )}>
                <Activity className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white truncate uppercase tracking-tight">{threat.description}</p>
                <div className="flex items-center gap-2 mt-1">
                    <span className="text-[9px] font-bold text-slate-600 uppercase tracking-wider">{threat.type}</span>
                    <span className="h-1 w-1 rounded-full bg-slate-800" />
                    <span className="text-[9px] font-mono text-slate-500">{threat.chain}</span>
                </div>
            </div>
            <ArrowUpRight className="h-3 w-3 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
    )
}

function MetricBox({ label, value, color }: { label: string, value: string, color: string }) {
    return (
        <div className="p-4 bg-slate-950/50 rounded-xl border border-slate-800/40">
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{label}</span>
            <div className={cn("text-lg font-black tracking-tighter mt-1", color)}>{value}</div>
        </div>
    )
}
