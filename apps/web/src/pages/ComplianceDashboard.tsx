import { 
    Shield, 
    FileText, 
    Globe, 
    AlertTriangle, 
    Search,
    Filter,
    Download,
    History
} from 'lucide-react'
import { useComplianceStore } from '@/stores/complianceStore'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { cn } from '@/lib/utils'

export function ComplianceDashboard() {
    const { sars } = useComplianceStore()

    return (
        <ErrorBoundary>
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2" role="banner">
                            <div className="p-2.5 rounded-2xl bg-blue-500/10 text-blue-500 shadow-inner ring-1 ring-blue-500/20" aria-hidden="true">
                                <Shield className="h-6 w-6" />
                            </div>
                            <h1 className="text-3xl font-black text-white tracking-tight">Compliance Command Hub</h1>
                        </div>
                        <p className="text-slate-400 text-sm font-medium flex items-center gap-2">
                            <span className="flex h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                            Last Regulatory Sync: 2 mins ago • Institutional Grade
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button 
                            aria-label="Create New SAR Filing"
                            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-500/20 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-900"
                        >
                            <FileText className="h-4 w-4" />
                            New SAR Filing
                        </button>
                    </div>
                </div>

                {/* KPI Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <KPICard 
                        label="Active SAR Filings" 
                        value="124" 
                        trend="+12%" 
                        icon={FileText} 
                        color="blue" 
                    />
                    <KPICard 
                        label="Sanctions Hits (24h)" 
                        value="12" 
                        trend="-4%" 
                        icon={AlertTriangle} 
                        color="red" 
                    />
                    <KPICard 
                        label="Travel Rule Comp." 
                        value="98.4%" 
                        trend="+1.2%" 
                        icon={Globe} 
                        color="emerald" 
                    />
                    <KPICard 
                        label="VASP Risk Alerts" 
                        value="42" 
                        trend="+5" 
                        icon={Shield} 
                        color="orange" 
                    />
                </div>

                {/* Main Content Area */}
                <div className="grid grid-cols-12 gap-8">
                    {/* SAR Workflow Monitor */}
                    <div className="col-span-12 xl:col-span-8">
                        <div className="card bg-slate-900/40 border-slate-800 p-8 h-full">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h3 className="text-sm font-black text-white uppercase tracking-[0.2em]">SAR Workflow Monitor</h3>
                                    <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Real-time status of regulatory submissions</p>
                                </div>
                                <div className="flex gap-2">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-500" />
                                        <input 
                                            type="text" 
                                            placeholder="SEARCH FILINGS..." 
                                            aria-label="Search SAR Filings"
                                            className="pl-8 pr-4 py-2 bg-black/20 border border-slate-800 rounded-lg text-[10px] uppercase font-black tracking-widest text-white focus:outline-none focus:border-blue-500/50 w-48 focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>
                                    <button 
                                        aria-label="Filter Filings"
                                        className="p-2 bg-black/20 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition-all focus:ring-1 focus:ring-blue-500"
                                    >
                                        <Filter className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-800">
                                            <th className="text-left py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Filing ID</th>
                                            <th className="text-left py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Case ID</th>
                                            <th className="text-left py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Subject</th>
                                            <th className="text-left py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                                            <th className="text-right py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/50">
                                        {sars.map((sar) => (
                                            <tr key={sar.id} className="group hover:bg-white/[0.02] transition-colors">
                                                <td className="py-4 text-[11px] font-bold text-blue-400 font-mono">{sar.id}</td>
                                                <td className="py-4 text-[11px] font-bold text-slate-300">{sar.caseId}</td>
                                                <td className="py-4 text-[11px] font-medium text-slate-100">{sar.subject}</td>
                                                <td className="py-4">
                                                    <span className={cn(
                                                        "px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter",
                                                        sar.status === 'FILED' ? "bg-emerald-500/10 text-emerald-400" :
                                                        sar.status === 'PENDING' ? "bg-orange-500/10 text-orange-400" :
                                                        sar.status === 'ACKNOWLEDGED' ? "bg-blue-500/10 text-blue-400" :
                                                        "bg-slate-500/10 text-slate-400"
                                                    )}>
                                                        {sar.status}
                                                    </span>
                                                </td>
                                                <td className="py-4 text-right">
                                                    <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-white transition-colors">
                                                        View Narrative
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* VASP Risk & Sanctions Feed */}
                    <div className="col-span-12 xl:col-span-4 space-y-8">
                        {/* VASP Risk Donut Placeholder */}
                        <div className="card bg-slate-900/40 border-slate-800 p-8">
                            <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-8">Global VASP Risk Distribution</h3>
                            <div className="h-48 w-full flex items-center justify-center border border-dashed border-slate-800 rounded-2xl relative">
                                <div className="text-center">
                                    <Globe className="h-10 w-10 text-slate-800 mx-auto mb-3 animate-pulse" />
                                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Risk Topography Loading...</p>
                                </div>
                            </div>
                            <div className="mt-8 grid grid-cols-2 gap-4">
                                <RiskLegend label="High Risk" count="12" color="red" />
                                <RiskLegend label="Medium Risk" count="28" color="orange" />
                                <RiskLegend label="Low Risk" count="156" color="emerald" />
                                <RiskLegend label="Sanctioned" count="4" color="purple" />
                            </div>
                        </div>

                        {/* Recent Sanctions Feed */}
                        <div className="card bg-slate-900/40 border-slate-800 p-8">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-sm font-black text-white uppercase tracking-[0.2em]">Recent Sanctions Alerts</h3>
                                <div className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                            </div>
                            <div className="space-y-6">
                                <SanctionsAlert 
                                    title="OFAC Match: Wallet X72..."
                                    desc="Entity identified in SDN list update. Transaction blocked."
                                    time="12m ago"
                                    severity="CRITICAL"
                                />
                                <SanctionsAlert 
                                    title="VASP Policy Breach"
                                    desc="High-volume transfer from unverified Seychelles VASP."
                                    time="45m ago"
                                    severity="HIGH"
                                />
                            </div>
                            <button className="w-full mt-8 py-3 bg-slate-800/50 rounded-xl border border-slate-700 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:bg-slate-800 hover:text-white transition-all">
                                View Full Audit Log
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-start gap-6 border-t border-slate-800 pt-8">
                    <button className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-blue-400 transition-colors">
                        <Download className="h-4 w-4" />
                        Download Regulatory Report
                    </button>
                    <button className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-white transition-colors">
                        <History className="h-4 w-4" />
                        View Archive Filings
                    </button>
                </div>
            </div>
        </ErrorBoundary>
    )
}

function KPICard({ label, value, trend, icon: Icon, color }: any) {
    const colorMap = {
        blue: 'text-blue-500 bg-blue-500/10 ring-blue-500/20',
        red: 'text-red-500 bg-red-500/10 ring-red-500/20',
        emerald: 'text-emerald-500 bg-emerald-500/10 ring-emerald-500/20',
        orange: 'text-orange-500 bg-orange-500/10 ring-orange-500/20'
    }

    return (
        <div className="card p-6 bg-slate-900/40 border-slate-800 group hover:border-slate-700 transition-all">
            <div className="flex items-center justify-between mb-4">
                <div className={cn("p-2 rounded-xl ring-1", colorMap[color as keyof typeof colorMap])}>
                    <Icon className="h-4 w-4" />
                </div>
                <div className={cn(
                    "px-2 py-0.5 rounded text-[10px] font-black",
                    trend.includes('+') ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                )}>
                    {trend}
                </div>
            </div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">{label}</p>
            <h4 className="text-2xl font-black text-white tracking-tight">{value}</h4>
        </div>
    )
}

function RiskLegend({ label, count, color }: any) {
    const colorMap = {
        red: 'bg-red-500',
        orange: 'bg-orange-500',
        emerald: 'bg-emerald-500',
        purple: 'bg-indigo-500'
    }
    return (
        <div className="flex items-center justify-between px-3 py-2 bg-black/20 rounded-lg border border-slate-800">
            <div className="flex items-center gap-2">
                <div className={cn("h-1.5 w-1.5 rounded-full", colorMap[color as keyof typeof colorMap])} />
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
            </div>
            <span className="text-[9px] font-black text-white">{count}</span>
        </div>
    )
}

function SanctionsAlert({ title, desc, time, severity }: any) {
    return (
        <div className="relative pl-6 border-l border-red-500/20 group cursor-pointer">
            <div className={cn(
                "absolute -left-[5px] top-0 h-2 w-2 rounded-full",
                severity === 'CRITICAL' ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" : "bg-orange-500"
            )} />
            <div className="flex items-center justify-between mb-1">
                <h4 className="text-[11px] font-black text-white uppercase tracking-tight group-hover:text-red-400 transition-colors">{title}</h4>
                <span className="text-[8px] font-black text-slate-500 uppercase">{time}</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed font-medium">{desc}</p>
        </div>
    )
}
