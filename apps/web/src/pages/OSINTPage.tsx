import { useState } from 'react'
import { 
    Rss, 
    ShieldCheck, 
    AlertTriangle, 
    Twitter, 
    Globe, 
    MessageSquare, 
    Clock, 
    ExternalLink,
    ShieldAlert
} from 'lucide-react'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { cn } from '@/lib/utils'

export function OSINTPage() {
    const [filter, setFilter] = useState('ALL')
    
    return (
        <ErrorBoundary>
            <div className="flex flex-col h-[calc(100vh-120px)] space-y-6 animate-in fade-in duration-700">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2.5 rounded-2xl bg-orange-500/10 text-orange-500 shadow-inner ring-1 ring-orange-500/20">
                                <Rss className="h-6 w-6" />
                            </div>
                            <h1 className="text-3xl font-black text-white tracking-tight">Intelligence Command</h1>
                        </div>
                        <p className="text-slate-400 text-sm font-medium flex items-center gap-2">
                            <span className="flex h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
                            OSINT Scrapers Active • Monitoring 140+ Sources
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex bg-slate-900/50 rounded-xl border border-slate-800 p-1">
                            {['ALL', 'SOCIAL', 'FORUMS', 'LABELS'].map((opt) => (
                                <button 
                                    key={opt}
                                    onClick={() => setFilter(opt)}
                                    className={cn(
                                        "px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
                                        filter === opt ? "text-white bg-slate-800 shadow-lg" : "text-slate-500 hover:text-slate-300"
                                    )}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex-1 grid grid-cols-12 gap-6 overflow-hidden">
                    {/* Live Intelligence Feed */}
                    <div className="col-span-8 bg-slate-900/40 rounded-3xl border border-slate-800/50 flex flex-col overflow-hidden">
                        <div className="p-6 border-b border-slate-800/50 flex items-center justify-between">
                            <h3 className="text-sm font-black text-white uppercase tracking-widest">Real-Time Intelligence Feed</h3>
                            <button className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/50 text-[10px] font-black text-slate-400 uppercase tracking-widest rounded-lg border border-slate-700 hover:text-white transition-all">
                                <Clock className="h-3 w-3" />
                                Pause Stream
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
                            <IntelCard 
                                source="Twitter" 
                                icon={<Twitter className="h-4 w-4" />} 
                                user="@ZachXBT" 
                                content="Another $12M drained from the unauthorized upgrade of Protocol X. Attacker address: 0x812...3A4. Funds already hitting Tornado Cash." 
                                time="2m ago" 
                                severity="high"
                            />
                            <IntelCard 
                                source="DarkWeb Monitor" 
                                icon={<ShieldAlert className="h-4 w-4" />} 
                                user="SentinelAI" 
                                content="New set of exchange API keys leaked on BreachForums. Correlating with recent high-velocity outflows from User #8122." 
                                time="14m ago" 
                                severity="critical"
                            />
                            <IntelCard 
                                source="EtherscanLabels" 
                                icon={<Globe className="h-4 w-4" />} 
                                user="System" 
                                content="Entity updated: 'Lazarus Group' linked address 0x921...F12 interacted with a major cross-chain bridge." 
                                time="45m ago" 
                                severity="medium"
                            />
                            <IntelCard 
                                source="Discord Labs" 
                                icon={<MessageSquare className="h-4 w-4" />} 
                                user="Mod-Squad" 
                                content="Suspicious influx of discord phishing reports targeting the NFT community. Same drainer signature as the 0x412... case." 
                                time="1h ago" 
                                severity="low"
                            />
                        </div>
                    </div>

                    {/* Intelligence Analysis Sidebar */}
                    <div className="col-span-4 flex flex-col space-y-6 overflow-hidden">
                        <div className="bg-slate-900/40 rounded-3xl border border-slate-800/50 p-6 flex flex-col overflow-hidden">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-sm font-black text-white uppercase tracking-widest">Risk Correlations</h3>
                                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                            </div>
                            
                            <div className="space-y-4">
                                <CorrelationItem label="Social Sentiment" value="NEGATIVE" risk="high" />
                                <CorrelationItem label="Malware Mentions" value="DETECTED" risk="critical" />
                                <CorrelationItem label="DEX Listing Speed" value="STABLE" risk="low" />
                            </div>
                        </div>

                        <div className="flex-1 bg-gradient-to-br from-orange-600/10 to-transparent rounded-3xl border border-orange-500/20 p-8 flex flex-col items-center justify-center text-center relative group overflow-hidden">
                            <AlertTriangle className="h-12 w-12 text-orange-500 mb-6 animate-bounce" />
                            <h2 className="text-xl font-black text-white uppercase tracking-tighter mb-2">Automated Alerting</h2>
                            <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest leading-relaxed">
                                AI is currently processing 14,281 social interactions to identify the next major vulnerability.
                            </p>
                            <button className="mt-8 px-8 py-3 bg-orange-600 hover:bg-orange-700 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-[0_0_20px_rgba(234,88,12,0.3)]">
                                Configure Scrapers
                            </button>
                            <div className="absolute -bottom-10 -left-10 h-32 w-32 bg-orange-500/5 blur-3xl rounded-full group-hover:bg-orange-500/10 transition-all duration-1000" />
                        </div>
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    )
}

function IntelCard({ source, icon, user, content, time, severity }: any) {
    const severityColors = {
        critical: "border-red-500/50 bg-red-500/5 group-hover:border-red-500",
        high: "border-orange-500/50 bg-orange-500/5 group-hover:border-orange-500",
        medium: "border-blue-500/50 bg-blue-500/5 group-hover:border-blue-500",
        low: "border-slate-800 bg-slate-900/50 group-hover:border-slate-600"
    }

    return (
        <div className={cn(
            "p-5 rounded-2xl border transition-all cursor-pointer group",
            severityColors[severity as keyof typeof severityColors]
        )}>
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-black/40 text-slate-400 group-hover:text-white transition-colors">
                        {icon}
                    </div>
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">{source} • {user}</span>
                </div>
                <span className="text-[9px] font-black text-slate-500 uppercase">{time}</span>
            </div>
            <p className="text-[11px] text-white font-bold leading-relaxed tracking-tight group-hover:text-cyan-400 transition-colors">
                {content}
            </p>
            <div className="mt-4 flex items-center justify-end">
                <ExternalLink className="h-3 w-3 text-slate-600 group-hover:text-white" />
            </div>
        </div>
    )
}

function CorrelationItem({ label, value, risk }: any) {
    return (
        <div className="flex items-center justify-between p-4 bg-black/20 rounded-2xl border border-white/5">
            <div>
                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">{label}</p>
                <p className="text-[11px] font-black text-white">{value}</p>
            </div>
            <div className={cn(
                "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter",
                risk === 'critical' ? "bg-red-500/10 text-red-400" :
                risk === 'high' ? "bg-orange-500/10 text-orange-400" :
                "bg-emerald-500/10 text-emerald-400"
            )}>
                {risk}
            </div>
        </div>
    )
}
