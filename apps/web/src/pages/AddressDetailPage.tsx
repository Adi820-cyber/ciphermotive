import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { ShieldAlert, Network, AlertTriangle, Activity, History, ShieldCheck, Zap, Copy, FileText, Share2, MoreHorizontal } from 'lucide-react'
import { useAddressStore } from '@/stores/addressStore'
import { TableSkeleton } from '@/components/ui/TableSkeleton'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

export function AddressDetailPage() {
    const { blockchain, address } = useParams()
    const { currentProfile: data, currentRisk: risk, loading, fetchProfile, clearCurrentData } = useAddressStore()

    const txData = [
        { time: '00:00', in: 120, out: 80 },
        { time: '04:00', in: 450, out: 320 },
        { time: '08:00', in: 300, out: 600 },
        { time: '12:00', in: 900, out: 400 },
        { time: '16:00', in: 600, out: 850 },
        { time: '20:00', in: 200, out: 450 },
    ]

    useEffect(() => {
        if (blockchain && address) {
            fetchProfile(blockchain, address)
        }
        return () => clearCurrentData()
    }, [blockchain, address, fetchProfile, clearCurrentData])

    const copyAddress = () => {
        if (address) {
            navigator.clipboard.writeText(address)
            toast.success('Address copied to clipboard')
        }
    }

    if (loading && !data) {
        return (
            <div className="space-y-6">
                <div className="h-20 w-1/3 bg-slate-800 animate-pulse rounded-lg" />
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="h-64 bg-slate-800 animate-pulse rounded-xl" />
                    <div className="h-64 bg-slate-800 animate-pulse rounded-xl" />
                </div>
                <TableSkeleton />
            </div>
        )
    }

    if (!data && !loading) return <div className="glass-card border-red-500/50 bg-red-500/5 p-8 text-center text-red-400">Failed to load intelligence for this address.</div>

    const riskScore = risk?.score || 0
    const isHighRisk = riskScore > 60

    return (
        <ErrorBoundary>
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Profile Header */}
                <div className="flex flex-col lg:flex-row justify-between items-start gap-8 border-b border-slate-800 pb-8">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="px-3 py-1 bg-slate-900 border border-slate-700 text-slate-400 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
                                {blockchain} Network
                            </span>
                            {data.entity_name ? (
                                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                                    <ShieldCheck className="h-3 w-3" />
                                    Verified: {data.entity_name}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 px-3 py-1 bg-slate-900 border border-slate-700 text-slate-500 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
                                    <Zap className="h-3 w-3" />
                                    Unidentified Entity
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-4 group">
                            <h1 className="text-4xl font-mono font-black text-white break-all tracking-tighter leading-none">
                                {address}
                            </h1>
                            <button onClick={copyAddress} className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-500 hover:text-white hover:border-slate-600 transition-all">
                                <Copy className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="mt-6 flex flex-wrap gap-2">
                            <ActionButton icon={<Network />} label="Initiate Trace" active />
                            <ActionButton icon={<FileText />} label="Add to Case" />
                            <ActionButton icon={<Share2 />} label="Export Intelligence" />
                            <ActionButton icon={<ShieldAlert />} label="Flag Risk" />
                        </div>
                    </div>

                    {/* Risk Gauge */}
                    <div className="relative group">
                        <div className={cn(
                            "absolute inset-0 blur-3xl opacity-20 transition-opacity duration-1000 group-hover:opacity-40",
                            isHighRisk ? "bg-red-500" : "bg-emerald-500"
                        )} />
                        <div className={cn(
                            "relative flex flex-col items-center justify-center w-40 h-40 rounded-full border-4 shadow-2xl transition-all duration-1000",
                            isHighRisk ? "border-red-500/30 bg-red-500/5 shadow-red-500/10" : "border-emerald-500/30 bg-emerald-500/5 shadow-emerald-500/10"
                        )}>
                            <span className={cn(
                                "text-6xl font-black tracking-tighter tabular-nums",
                                isHighRisk ? "text-red-500" : "text-emerald-500"
                            )}>{riskScore}</span>
                            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.3em] mt-1">Risk Index</span>
                            
                            {/* Animated ring */}
                            <svg className="absolute inset-0 w-full h-full -rotate-90">
                                <circle 
                                    cx="80" cy="80" r="76" 
                                    fill="none" 
                                    stroke="currentColor" 
                                    strokeWidth="4" 
                                    strokeDasharray={2 * Math.PI * 76}
                                    strokeDashoffset={2 * Math.PI * 76 * (1 - riskScore / 100)}
                                    className={cn(
                                        "transition-all duration-1000",
                                        isHighRisk ? "text-red-500" : "text-emerald-500"
                                    )}
                                />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-12 gap-6">
                    {/* Behavioral Profile */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="glass-card p-6">
                            <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2 mb-6">
                                <Activity className="h-4 w-4 text-brand-400" /> Behavioral Fingerprint
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                <BehaviorTag label="High Velocity" active={isHighRisk} />
                                <BehaviorTag label="Mixer Interaction" active={isHighRisk} />
                                <BehaviorTag label="DEX Power User" />
                                <BehaviorTag label="Early Adopter" />
                                <BehaviorTag label="MEV Bot Candidate" />
                                <BehaviorTag label="Smart Contract" />
                            </div>
                            <div className="mt-8 pt-8 border-t border-slate-800/50 space-y-4">
                                <ProfileMetric label="Total Balance" value={data.balance || '0.00 BTC'} />
                                <ProfileMetric label="Inbound TXs" value={data.tx_count_in} color="text-emerald-400" />
                                <ProfileMetric label="Outbound TXs" value={data.tx_count_out} color="text-red-400" />
                                <ProfileMetric label="First Seen" value={data.first_seen ? new Date(data.first_seen).toLocaleDateString() : 'N/A'} />
                            </div>
                        </div>

                        {/* Security Risk Cluster */}
                        <div className="glass-card p-6 border-red-500/20 bg-red-500/5">
                            <h3 className="text-sm font-bold text-red-500 uppercase tracking-widest flex items-center gap-2 mb-6">
                                <ShieldAlert className="h-4 w-4" /> Priority Risk Factors
                            </h3>
                            <div className="space-y-3">
                                {risk?.factors?.length > 0 ? (
                                    risk.factors.map((f: string, i: number) => (
                                        <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-slate-950/50 border border-red-500/10 group hover:border-red-500/30 transition-all">
                                            <AlertTriangle className="h-4 w-4 text-red-500 mt-1 shrink-0" />
                                            <span className="text-sm text-slate-300 font-medium leading-relaxed">{f}</span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-8 text-center text-slate-500">
                                        <ShieldCheck className="h-8 w-8 mx-auto mb-2 opacity-20 text-emerald-500" />
                                        <p className="text-xs uppercase tracking-widest font-bold">No active threats detected</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Transaction Analytics */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className="glass-card p-6 h-full">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                                    <History className="h-4 w-4 text-blue-400" /> Transaction Velocity (24h)
                                </h3>
                                <div className="flex gap-4">
                                    <div className="flex items-center gap-1.5">
                                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                        <span className="text-[10px] font-bold text-slate-500 tracking-widest">INFLOW</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <div className="h-1.5 w-1.5 rounded-full bg-magenta-500" style={{ backgroundColor: '#d946ef' }} />
                                        <span className="text-[10px] font-bold text-slate-500 tracking-widest">OUTFLOW</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={txData}>
                                        <defs>
                                            <linearGradient id="glowIn" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                            </linearGradient>
                                            <linearGradient id="glowOut" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#d946ef" stopOpacity={0.15} />
                                                <stop offset="95%" stopColor="#d946ef" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} strokeOpacity={0.3} />
                                        <XAxis dataKey="time" hide />
                                        <YAxis hide />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#09090b', borderColor: '#1e293b', color: '#fff' }}
                                            itemStyle={{ fontSize: '10px' }}
                                        />
                                        <Area type="monotone" dataKey="in" stroke="#10b981" fill="url(#glowIn)" strokeWidth={2} />
                                        <Area type="monotone" dataKey="out" stroke="#d946ef" fill="url(#glowOut)" strokeWidth={2} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-800/50 pt-8">
                                <MetricBox label="Avg TX Size" value="1.42 ETH" color="text-white" />
                                <MetricBox label="Active Days" value="442" color="text-white" />
                                <MetricBox label="Reliability" value="98.2%" color="text-emerald-400" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Counterparty Analysis Placeholder */}
                <div className="glass-card p-0 overflow-hidden relative group">
                    <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/40">
                        <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                            <MoreHorizontal className="h-4 w-4 text-slate-500" /> Intellectual Nexus (Counterparties)
                        </h3>
                        <div className="flex gap-2">
                            <button className="h-8 px-3 rounded-md bg-slate-950 border border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-white transition-all">Filter</button>
                            <button className="h-8 px-3 rounded-md bg-slate-950 border border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-white transition-all">Export</button>
                        </div>
                    </div>
                    <div className="p-12 text-center text-slate-600 bg-slate-950/20">
                        <Network className="h-16 w-16 mx-auto mb-4 opacity-5" />
                        <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Forensic Graph Engine Initialization pending Phase 6 upgrade</p>
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    )
}

function ActionButton({ icon, label, active }: { icon: any, label: string, active?: boolean }) {
    return (
        <button className={cn(
            "flex items-center gap-2 h-10 px-4 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all",
            active 
                ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20" 
                : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-600"
        )}>
            {icon}
            {label}
        </button>
    )
}

function BehaviorTag({ label, active }: { label: string, active?: boolean }) {
    return (
        <div className={cn(
            "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all",
            active 
                ? "bg-red-500/10 border-red-500/30 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.1)]" 
                : "bg-slate-900 border-slate-700 text-slate-400"
        )}>
            {label}
        </div>
    )
}

function ProfileMetric({ label, value, color }: { label: string, value: any, color?: string }) {
    return (
        <div className="flex justify-between items-center group">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
            <span className={cn("text-sm font-black tracking-tight", color || "text-white")}>{value || '---'}</span>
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
