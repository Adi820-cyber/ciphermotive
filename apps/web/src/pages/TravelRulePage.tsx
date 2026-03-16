import { 
    RefreshCcw, 
    ArrowRight, 
    ShieldCheck, 
    AlertCircle, 
    User, 
    Building2,
    DollarSign,
    Lock,
    Search
} from 'lucide-react'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { cn } from '@/lib/utils'

export function TravelRulePage() {
    return (
        <ErrorBoundary>
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2.5 rounded-2xl bg-orange-500/10 text-orange-500 shadow-inner ring-1 ring-orange-500/20">
                                <RefreshCcw className="h-6 w-6" />
                            </div>
                            <h1 className="text-3xl font-black text-white tracking-tight">Travel Rule Portal</h1>
                        </div>
                        <p className="text-slate-400 text-sm font-medium flex items-center gap-2">
                            <span className="flex h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
                            FATF Interpretive Note to Recommendation 15 compliance monitor
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all">
                            Compliance Audit Trail
                        </button>
                    </div>
                </div>

                {/* Verification Engine */}
                <div className="grid grid-cols-12 gap-8">
                    <div className="col-span-12 xl:col-span-8">
                        <div className="card bg-slate-900/40 border-slate-800 p-8">
                            <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-8">TX Verification Engine</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Transaction Hash</label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                        <input 
                                            type="text" 
                                            placeholder="ENTER HASH TO VERIFY..." 
                                            className="w-full pl-10 pr-4 py-3 bg-black/20 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-orange-500/50"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Amount (USD Threshold: $1,000)</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                        <input 
                                            type="text" 
                                            placeholder="0.00" 
                                            className="w-full pl-10 pr-4 py-3 bg-black/20 border border-slate-800 rounded-xl text-xs font-black text-white focus:outline-none focus:border-orange-500/50"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 border border-dashed border-slate-800 rounded-3xl bg-black/10">
                                <div className="flex flex-col md:flex-row items-center justify-between gap-12">
                                    <VASPNode label="Originator VASP" name="Binance Global" icon={Building2} />
                                    <ArrowRight className="h-8 w-8 text-slate-800 hidden md:block" />
                                    <VASPNode label="Beneficiary VASP" name="Coinbase Inc" icon={Building2} />
                                </div>
                            </div>

                            <button className="w-full mt-8 py-4 bg-orange-600 hover:bg-orange-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-orange-500/10">
                                Run Compliance Check
                            </button>
                        </div>
                    </div>

                    <div className="col-span-12 xl:col-span-4 space-y-8">
                        {/* Compliance Status */}
                        <div className="card bg-slate-900/40 border-slate-800 p-8">
                            <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-8">Status Check</h3>
                            <div className="space-y-6">
                                <StatusItem label="Identity Verified" status="SUCCESS" icon={User} />
                                <StatusItem label="Sanctions Screening" status="SUCCESS" icon={Lock} />
                                <StatusItem label="VASP Registration" status="SUCCESS" icon={ShieldCheck} />
                                <StatusItem label="Originator Data" status="PENDING" icon={AlertCircle} />
                            </div>
                        </div>

                        {/* Recent Info-Exchanges */}
                        <div className="card bg-gradient-to-br from-orange-600/10 to-transparent border-orange-500/20 p-8 relative overflow-hidden group">
                           <div className="relative z-10">
                                <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-6">Recent Info-Exchanges</h3>
                                <div className="space-y-4">
                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
                                        Last exchange successful between <span className="text-white">Kraken</span> and <span className="text-white">Bitstamp</span> (TX: 0x42...f1)
                                    </p>
                                </div>
                           </div>
                        </div>
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    )
}

function VASPNode({ label, name, icon: Icon }: any) {
    return (
        <div className="flex flex-col items-center text-center space-y-4">
            <div className="p-5 rounded-3xl bg-slate-800 border border-slate-700 shadow-xl">
                <Icon className="h-8 w-8 text-orange-500" />
            </div>
            <div>
                <p className="text-[8px] font-black text-slate-600 uppercase tracking-[0.2em] mb-1">{label}</p>
                <p className="text-sm font-black text-white uppercase tracking-tight">{name}</p>
            </div>
        </div>
    )
}

function StatusItem({ label, status, icon: Icon }: any) {
    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <Icon className="h-4 w-4 text-slate-500" />
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{label}</span>
            </div>
            <span className={cn(
                "text-[9px] font-black px-2 py-0.5 rounded",
                status === 'SUCCESS' ? "bg-emerald-500/10 text-emerald-400" : "bg-orange-500/10 text-orange-400"
            )}>
                {status}
            </span>
        </div>
    )
}
