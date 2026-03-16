import { 
    FileText, 
    Plus, 
    Search, 
    Filter, 
    Download, 
    Send,
    Edit3,
    Trash2,
    CheckCircle2,
    AlertCircle,
    Clock
} from 'lucide-react'
import { useComplianceStore, SAR } from '@/stores/complianceStore'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { useState } from 'react'
import { cn } from '@/lib/utils'

export function SARManagementPage() {
    const { sars } = useComplianceStore()
    const [activeTab, setActiveTab] = useState<'ALL' | 'DRAFT' | 'FILED'>('ALL')

    const filteredSars = sars.filter(sar => {
        if (activeTab === 'ALL') return true
        return sar.status === activeTab
    })

    return (
        <ErrorBoundary>
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2" role="banner">
                            <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-500 shadow-inner ring-1 ring-indigo-500/20" aria-hidden="true">
                                <FileText className="h-6 w-6" />
                            </div>
                            <h1 className="text-3xl font-black text-white tracking-tight">SAR Management Center</h1>
                        </div>
                        <p className="text-slate-400 text-sm font-medium flex items-center gap-2">
                            <span className="flex h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                            Secure portal for regulatory reporting and suspicious activity tracking
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button 
                            aria-label="Create New SAR Filing"
                            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/20 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
                        >
                            <Plus className="h-4 w-4" />
                            New SAR Filing
                        </button>
                    </div>
                </div>

                {/* Workflow Filters */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex bg-slate-900/50 rounded-xl border border-slate-800 p-1">
                        {['ALL', 'DRAFT', 'FILED'].map((tab) => (
                            <button 
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className={cn(
                                    "px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
                                    activeTab === tab ? "text-white bg-slate-800 shadow-lg" : "text-slate-500 hover:text-slate-300"
                                )}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                            <input 
                                type="text" 
                                placeholder="SEARCH FILINGS..." 
                                className="pl-10 pr-4 py-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-[10px] uppercase font-black tracking-widest text-white focus:outline-none focus:border-indigo-500/50 w-64"
                            />
                        </div>
                        <button className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-slate-400 hover:text-white transition-all">
                            <Filter className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* SAR Filings Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredSars.map((sar) => (
                        <SARCard key={sar.id} sar={sar} />
                    ))}
                </div>
            </div>
        </ErrorBoundary>
    )
}

function SARCard({ sar }: { sar: SAR }) {
    const statusConfig = {
        DRAFT: { color: 'text-slate-400', bg: 'bg-slate-500/10', ring: 'ring-slate-500/20', icon: Clock },
        PENDING: { color: 'text-orange-400', bg: 'bg-orange-500/10', ring: 'ring-orange-500/20', icon: AlertCircle },
        FILED: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', ring: 'ring-emerald-500/20', icon: CheckCircle2 },
        ACKNOWLEDGED: { color: 'text-blue-400', bg: 'bg-blue-500/10', ring: 'ring-blue-500/20', icon: CheckCircle2 }
    }

    const config = statusConfig[sar.status as keyof typeof statusConfig] || statusConfig.DRAFT

    return (
        <div className="card bg-slate-900/40 border-slate-800 p-6 overlow-hidden group hover:border-indigo-500/30 transition-all flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest font-mono">{sar.id}</span>
                <div className={cn("px-2 py-0.5 rounded flex items-center gap-1.5", config.bg, config.ring)}>
                    <config.icon className={cn("h-3 w-3", config.color)} />
                    <span className={cn("text-[9px] font-black uppercase tracking-tight", config.color)}>{sar.status}</span>
                </div>
            </div>

            <h3 className="text-lg font-black text-white mb-2 leading-tight group-hover:text-indigo-400 transition-colors">{sar.subject}</h3>
            <p className="text-xs text-slate-500 font-medium line-clamp-2 mb-6 leading-relaxed">
                {sar.narrative}
            </p>

            <div className="mt-auto space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-black/20 rounded-lg p-3 border border-slate-800">
                        <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-0.5">Jurisdiction</p>
                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-tight">{sar.jurisdiction}</p>
                    </div>
                    <div className="bg-black/20 rounded-lg p-3 border border-slate-800">
                        <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-0.5">Case ID</p>
                        <p className="text-[10px] font-black text-blue-400 uppercase tracking-tight">{sar.caseId}</p>
                    </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-800/50">
                    <div className="flex items-center gap-2">
                        <button className="p-2 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-all">
                            <Edit3 className="h-4 w-4" />
                        </button>
                        <button className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all">
                        {sar.status === 'DRAFT' ? 'Submit Filing' : 'Download PDF'}
                        {sar.status === 'DRAFT' ? <Send className="h-3 w-3" /> : <Download className="h-3 w-3" />}
                    </button>
                </div>
            </div>
        </div>
    )
}
