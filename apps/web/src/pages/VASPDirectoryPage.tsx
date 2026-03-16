import { 
    Globe, 
    Search, 
    Filter, 
    Activity,
    ArrowUpRight,
    Map
} from 'lucide-react'
import { useComplianceStore, VASP } from '@/stores/complianceStore'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { cn } from '@/lib/utils'

export function VASPDirectoryPage() {
    const { vasps } = useComplianceStore()

    return (
        <ErrorBoundary>
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2" role="banner">
                            <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-500 shadow-inner ring-1 ring-emerald-500/20" aria-hidden="true">
                                <Globe className="h-6 w-6" />
                            </div>
                            <h1 className="text-3xl font-black text-white tracking-tight">Global VASP Directory</h1>
                        </div>
                        <p className="text-slate-400 text-sm font-medium flex items-center gap-2">
                            <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Comprehensive registry of 4,200+ Virtual Asset Service Providers
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                            <input 
                                type="text" 
                                placeholder="SEARCH VASP REGISTRY..." 
                                aria-label="Search VASP Registry"
                                className="pl-10 pr-4 py-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-[10px] uppercase font-black tracking-widest text-white focus:outline-none focus:border-emerald-500/50 w-72 focus:ring-1 focus:ring-emerald-500"
                            />
                        </div>
                        <button 
                            aria-label="Filter VASP Registry"
                            className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-slate-400 hover:text-white transition-all focus:ring-1 focus:ring-emerald-500"
                        >
                            <Filter className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* VASP Explorer Grid */}
                <div className="grid grid-cols-12 gap-8">
                    {/* Interactive Map Placeholder */}
                    <div className="col-span-12 xl:col-span-7">
                        <div className="card bg-slate-900/40 border-slate-800 p-8 h-full min-h-[500px] flex flex-col relative overflow-hidden group">
                            <div className="flex items-center justify-between mb-8 relative z-10">
                                <h3 className="text-sm font-black text-white uppercase tracking-[0.2em]">Regulatory Hotspots</h3>
                                <div className="flex gap-2">
                                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[8px] font-black uppercase">Low Risk: 84%</span>
                                    <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 text-[8px] font-black uppercase">High Risk: 16%</span>
                                </div>
                            </div>
                            
                            <div className="flex-1 border border-dashed border-slate-800 rounded-3xl bg-black/20 flex items-center justify-center relative z-10">
                                <div className="text-center">
                                    <Map className="h-12 w-12 text-slate-800 mx-auto mb-4" />
                                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Geospatial Intelligence Rendering...</p>
                                </div>
                            </div>
                            
                            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-3xl rounded-full -mr-32 -mt-32" />
                        </div>
                    </div>

                    {/* VASP Directory List */}
                    <div className="col-span-12 xl:col-span-5 space-y-6">
                        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Featured Listings</h3>
                        {vasps.map((vasp) => (
                            <VASPCard key={vasp.id} vasp={vasp} />
                        ))}
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    )
}

function VASPCard({ vasp }: { vasp: VASP }) {
    const riskMap = {
        LOW: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        MEDIUM: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
        HIGH: 'bg-red-500/10 text-red-400 border-red-500/20'
    }

    return (
        <div className="card bg-slate-900/40 border-slate-800 p-5 hover:border-emerald-500/30 transition-all cursor-pointer group">
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-slate-800 flex items-center justify-center border border-slate-700">
                        <Activity className="h-5 w-5 text-slate-400 group-hover:text-emerald-400 transition-colors" />
                    </div>
                    <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-tight">{vasp.name}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[9px] font-bold text-slate-500 uppercase">{vasp.jurisdiction}</span>
                            <span className="h-1 w-1 rounded-full bg-slate-700" />
                            <span className="text-[9px] font-bold text-blue-400 uppercase">{vasp.status}</span>
                        </div>
                    </div>
                </div>
                <div className={cn("px-2 py-0.5 rounded text-[8px] font-black border uppercase tracking-widest", riskMap[vasp.riskLevel])}>
                    {vasp.riskLevel} RISK
                </div>
            </div>
            
            <p className="text-[10px] text-slate-500 font-medium mb-4">{vasp.details}</p>
            
            <div className="flex items-center justify-between pt-4 border-t border-slate-800/50">
                <div className="flex gap-4">
                    <div className="flex flex-col">
                        <span className="text-[7px] font-black text-slate-600 uppercase tracking-widest">Score</span>
                        <span className="text-[10px] font-black text-white">92/100</span>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[7px] font-black text-slate-600 uppercase tracking-widest">Active Tx</span>
                        <span className="text-[10px] font-black text-white">4.2M</span>
                    </div>
                </div>
                <button className="flex items-center gap-1.5 text-[9px] font-black text-emerald-400 uppercase tracking-widest hover:text-emerald-300 transition-colors">
                    View Registry Profile
                    <ArrowUpRight className="h-3 w-3" />
                </button>
            </div>
        </div>
    )
}
