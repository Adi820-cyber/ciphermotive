import { useEffect } from 'react'
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
    AreaChart, Area, PieChart, Pie, Cell, Legend 
} from 'recharts'
import { 
    TrendingUp, ShieldAlert, Globe, Activity, 
    Download, RefreshCw, Zap, ChevronRight
} from 'lucide-react'
import { useAnalyticsStore } from '@/stores/analyticsStore'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { cn } from '@/lib/utils'

export function AnalyticsPage() {
    const { 
        riskDistribution, 
        alertTrends, 
        blockchainActivity, 
        topAddresses, 
        loading, 
        fetchAnalyticsData 
    } = useAnalyticsStore()

    useEffect(() => {
        fetchAnalyticsData()
    }, [fetchAnalyticsData])

    return (
        <ErrorBoundary>
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2.5 rounded-2xl bg-brand-500/10 text-brand-500 shadow-inner ring-1 ring-brand-500/20">
                                <TrendingUp className="h-6 w-6" />
                            </div>
                            <h1 className="text-3xl font-black text-white tracking-tight">Forensic Command Center</h1>
                        </div>
                        <p className="text-slate-400 text-sm font-medium flex items-center gap-2">
                            <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Macro-intelligence engine active across 14 forensic nodes
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex bg-slate-900/50 rounded-xl border border-slate-800 p-1">
                            <button className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-white bg-slate-800 rounded-lg shadow-lg">7D</button>
                            <button className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">30D</button>
                            <button className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors">90D</button>
                        </div>
                        <button className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-slate-400 hover:text-white hover:border-brand-500/30 transition-all">
                            <Download className="h-4 w-4" />
                        </button>
                        <button 
                            onClick={() => fetchAnalyticsData()}
                            className={cn(
                                "p-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-500 hover:bg-brand-500 hover:text-white transition-all",
                                loading && "animate-spin"
                            )}
                        >
                            <RefreshCw className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* KPI Scorecards */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                    <AnalyticsCard
                        title="Global Risk Score"
                        value="68.4"
                        trend="+2.1%"
                        trendLabel="vs last week"
                        icon={<ShieldAlert className="h-5 w-5" />}
                        color="text-brand-400"
                    />
                    <AnalyticsCard
                        title="Detection Velocity"
                        value="1.2s"
                        trend="-140ms"
                        trendLabel="optimization"
                        icon={<Zap className="h-5 w-5" />}
                        color="text-emerald-400"
                    />
                    <AnalyticsCard
                        title="Monitored Entities"
                        value="14,204"
                        trend="+842"
                        trendLabel="new this week"
                        icon={<Globe className="h-5 w-5" />}
                        color="text-blue-400"
                    />
                    <AnalyticsCard
                        title="SAR Compliance"
                        value="124"
                        trend="Active"
                        trendLabel="Live Reporting"
                        icon={<Activity className="h-5 w-5" />}
                        color="text-orange-400"
                    />
                </div>

                {/* Primary Visualization Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Alert Trends Chart */}
                    <div className="xl:col-span-2 card bg-slate-900/40 p-6 border-brand-500/10">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h3 className="text-sm font-black text-white uppercase tracking-[0.2em]">Forensic Intel Trends</h3>
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Daily alert frequency across protocols</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-red-500" />
                                    <span className="text-[9px] font-black text-slate-400 uppercase">Critical</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-orange-500" />
                                    <span className="text-[9px] font-black text-slate-400 uppercase">High</span>
                                </div>
                            </div>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={alertTrends}>
                                    <defs>
                                        <linearGradient id="colorCritical" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                                        </linearGradient>
                                        <linearGradient id="colorHigh" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/>
                                            <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                    <XAxis 
                                        dataKey="timestamp" 
                                        stroke="#475569" 
                                        fontSize={9} 
                                        tickLine={false} 
                                        axisLine={false}
                                        tickFormatter={(val) => new Date(val).toLocaleDateString()} 
                                    />
                                    <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                                    <RechartsTooltip 
                                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                                        itemStyle={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: 900 }}
                                    />
                                    <Area type="monotone" dataKey="critical" stroke="#ef4444" fillOpacity={1} fill="url(#colorCritical)" strokeWidth={2} />
                                    <Area type="monotone" dataKey="high" stroke="#f97316" fillOpacity={1} fill="url(#colorHigh)" strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Risk Distribution Pie */}
                    <div className="card bg-slate-900/40 p-6 border-brand-500/10">
                        <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-8 text-center">Threat Landscape</h3>
                        <div className="h-[250px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={riskDistribution}
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="count"
                                    >
                                        {riskDistribution.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip />
                                    <Legend 
                                        verticalAlign="bottom" 
                                        height={36} 
                                        formatter={(val) => <span className="text-[10px] font-black uppercase text-slate-400">{val}</span>}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-6 space-y-3">
                            {riskDistribution.map((risk) => (
                                <div key={risk.level} className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest px-4 py-2 bg-slate-800/20 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: risk.color }} />
                                        <span className="text-slate-200">{risk.level}</span>
                                    </div>
                                    <span className="text-slate-400">{risk.count} hits</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Secondary Visualization Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    {/* Activity by Chain */}
                    <div className="card bg-slate-900/40 p-6 border-brand-500/10">
                        <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-8">Multi-Chain Propagation</h3>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={blockchainActivity}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={true} vertical={false} />
                                    <XAxis 
                                        dataKey="blockchain" 
                                        stroke="#475569" 
                                        fontSize={10} 
                                        tickLine={false} 
                                        axisLine={false} 
                                    />
                                    <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                                    <RechartsTooltip 
                                        cursor={{fill: 'rgba(255,255,255,0.02)'}}
                                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                                    />
                                    <Bar dataKey="volume" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={24} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Top Risk Targets */}
                    <div className="card bg-slate-900/40 border-brand-500/10 overflow-hidden">
                        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                            <h3 className="text-sm font-black text-white uppercase tracking-[0.2em]">Top Risk Entities</h3>
                            <button className="text-[10px] font-black text-brand-400 uppercase tracking-widest hover:text-brand-300">Detailed Audit</button>
                        </div>
                        <div className="divide-y divide-slate-800">
                            {topAddresses.slice(0, 5).map((addr, i) => (
                                <div key={i} className="p-4 flex items-center gap-4 group hover:bg-slate-800/10 transition-all cursor-pointer">
                                    <div className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-500 border border-slate-700">
                                        0{i + 1}
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-xs font-mono text-slate-300 truncate tracking-tighter">{addr.address}</p>
                                        <div className="flex items-center gap-3 mt-1">
                                            <span className="text-[9px] font-black text-slate-500 uppercase">{addr.blockchain}</span>
                                            <div className="h-1 w-1 rounded-full bg-slate-700" />
                                            <span className="text-[9px] font-black text-slate-500 uppercase">{addr.tx_count} Transactions</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={cn(
                                            "text-[10px] font-black px-2 py-1 rounded border",
                                            addr.risk_score >= 80 ? "bg-red-500/10 text-red-400 border-red-500/20" :
                                            addr.risk_score >= 50 ? "bg-orange-500/10 text-orange-400 border-orange-500/20" :
                                            "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                        )}>
                                            {addr.risk_score} SCORE
                                        </span>
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-slate-700 group-hover:text-brand-500 transition-colors" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    )
}

function AnalyticsCard({ title, value, trend, trendLabel, icon, color }: any) {
    return (
        <div className="group relative overflow-hidden card bg-slate-900/40 p-6 border-brand-500/10 hover:border-brand-500/30 transition-all duration-500">
            <div className="flex items-center justify-between mb-4">
                <div className={cn("p-2.5 rounded-xl bg-slate-800 transition-colors group-hover:bg-slate-700", color)}>
                    {icon}
                </div>
                {trend && (
                    <span className={cn(
                        "text-[10px] font-black px-2 py-1 rounded shadow-sm",
                        trend.includes('+') || trend === 'Active' ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                    )}>
                        {trend}
                    </span>
                )}
            </div>
            <div>
                <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{title}</h3>
                <p className="text-2xl font-black text-white tracking-tighter group-hover:scale-105 transition-transform origin-left duration-500">{value}</p>
                <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mt-1">{trendLabel}</p>
            </div>
            {/* Subtle glow effect */}
            <div className="absolute -bottom-1 -right-1 h-12 w-12 bg-brand-500/5 blur-2xl group-hover:bg-brand-500/10 transition-all" />
        </div>
    )
}
