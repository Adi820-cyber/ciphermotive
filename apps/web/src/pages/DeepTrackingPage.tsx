import { useState } from 'react'
import { 
    Globe, 
    Share2, 
    Zap, 
    Layers,
    Download,
    BarChart3,
    ArrowUpRight,
    Coins
} from 'lucide-react'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { cn } from '@/lib/utils'

export function DeepTrackingPage() {
    const [activeChain, setActiveChain] = useState('ALL')
    
    return (
        <ErrorBoundary>
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2.5 rounded-2xl bg-purple-500/10 text-purple-500 shadow-inner ring-1 ring-purple-500/20">
                                <Globe className="h-6 w-6" />
                            </div>
                            <h1 className="text-3xl font-black text-white tracking-tight">Multi-Chain Intelligence Hub</h1>
                        </div>
                        <p className="text-slate-400 text-sm font-medium flex items-center gap-2">
                            <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Cross-chain state monitors active on 8 protocols
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex bg-slate-900/50 rounded-xl border border-slate-800 p-1">
                            {['ALL', 'ETH', 'BSC', 'SOL', 'POLY'].map((chain) => (
                                <button 
                                    key={chain}
                                    onClick={() => setActiveChain(chain)}
                                    className={cn(
                                        "px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all",
                                        activeChain === chain ? "text-white bg-slate-800 shadow-lg" : "text-slate-500 hover:text-slate-300"
                                    )}
                                >
                                    {chain}
                                </button>
                            ))}
                        </div>
                        <button className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-slate-400 hover:text-white transition-all">
                            <Download className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* Tracking Suite Grid */}
                <div className="grid grid-cols-12 gap-8">
                    {/* Bridge Tracking (Large Column) */}
                    <div className="col-span-12 xl:col-span-8 flex flex-col space-y-8">
                        {/* Sankey/Bridge Flow placeholder */}
                        <div className="card bg-slate-900/40 p-8 border-purple-500/10 overflow-hidden relative group">
                            <div className="flex items-center justify-between mb-8 relative z-10">
                                <div>
                                    <h3 className="text-sm font-black text-white uppercase tracking-[0.2em]">Cross-Chain Fund Flow</h3>
                                    <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Sankey visualization of inter-chain propagation</p>
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                                        <span className="text-[9px] font-black text-slate-400 uppercase">ETH Mainnet</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-purple-500" />
                                        <span className="text-[9px] font-black text-slate-400 uppercase">Arbitrum</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="h-[400px] w-full flex items-center justify-center border border-dashed border-slate-800 rounded-2xl bg-black/20">
                                <div className="text-center">
                                    <Share2 className="h-12 w-12 text-slate-800 mx-auto mb-4 animate-pulse" />
                                    <p className="text-slate-600 font-black text-[10px] uppercase tracking-[0.3em]">Sankey Diagram Rendering...</p>
                                </div>
                            </div>
                            
                            {/* Stats overlay */}
                            <div className="grid grid-cols-3 gap-6 mt-8">
                                <BridgeStat label="BRIDGE VOL (24H)" value="$42.5M" trend="+12%" />
                                <BridgeStat label="UNIQUE BRIDGERS" value="1,842" trend="+5.2%" />
                                <BridgeStat label="AVG SLIPPAGE" value="0.04%" trend="-2%" />
                            </div>
                        </div>

                        {/* DeFi Profiler */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="card bg-slate-900/40 p-8 border-emerald-500/10">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-sm font-black text-white uppercase tracking-[0.2em]">Protocol Exposure</h3>
                                    <Layers className="h-4 w-4 text-emerald-500" />
                                </div>
                                <div className="space-y-5">
                                    <DeFiItem 
                                        name="Uniswap V3" 
                                        type="DEX" 
                                        exposure="$1.2M" 
                                        risk="Low" 
                                        color="blue" 
                                    />
                                    <DeFiItem 
                                        name="Aave V3" 
                                        type="Lending" 
                                        exposure="$850K" 
                                        risk="Low" 
                                        color="purple" 
                                    />
                                    <DeFiItem 
                                        name="Curve Finance" 
                                        type="DEX/Stable" 
                                        exposure="$2.4M" 
                                        risk="Medium" 
                                        color="emerald" 
                                    />
                                    <DeFiItem 
                                        name="Tornado Cash" 
                                        type="Mixer" 
                                        exposure="$120K" 
                                        risk="Critical" 
                                        color="red" 
                                    />
                                </div>
                            </div>

                            <div className="card bg-slate-900/40 p-8 border-brand-500/10 flex flex-col">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-sm font-black text-white uppercase tracking-[0.2em]">Yield & Liquidity Pulse</h3>
                                    <BarChart3 className="h-4 w-4 text-brand-500" />
                                </div>
                                <div className="flex-1 flex items-center justify-center border border-dashed border-slate-800 rounded-2xl">
                                    <Zap className="h-8 w-8 text-slate-800 animate-pulse" />
                                </div>
                                <div className="mt-6 flex items-center justify-between">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active LP Positions: 12</span>
                                    <button className="text-[10px] font-black text-brand-400 uppercase hover:text-brand-300">View All</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* NFT Forensics (Sidebar Column) */}
                    <div className="col-span-12 xl:col-span-4 flex flex-col space-y-8">
                        <div className="bg-slate-900/40 rounded-3xl border border-slate-800 p-6 overlow-hidden">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-sm font-black text-white uppercase tracking-[0.2em]">NFT Forensic Feed</h3>
                                <Coins className="h-4 w-4 text-orange-500" />
                            </div>
                            
                            <div className="space-y-4">
                                <NFTTransferItem 
                                    collection="Bored Ape Yacht Club" 
                                    id="#4210" 
                                    price="72.5 ETH" 
                                    time="12m ago" 
                                    status="CLEAN" 
                                />
                                <NFTTransferItem 
                                    collection="Azuki" 
                                    id="#842" 
                                    price="14.2 ETH" 
                                    time="45m ago" 
                                    status="WASH_DETECTION" 
                                />
                                <NFTTransferItem 
                                    collection="CryptoPunks" 
                                    id="#9182" 
                                    price="0 ETH" 
                                    time="1h ago" 
                                    status="SUSPICIOUS_TRANSFER" 
                                />
                                <NFTTransferItem 
                                    collection="DeGods" 
                                    id="#104" 
                                    price="4.5K SOL" 
                                    time="3h ago" 
                                    status="CLEAN" 
                                />
                            </div>

                            <button className="w-full mt-8 py-4 bg-slate-800/50 rounded-2xl border border-slate-700 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:bg-slate-800 hover:text-white transition-all">
                                Load Discovery Logs
                            </button>
                        </div>

                        {/* Global Intelligence Stats */}
                        <div className="card bg-gradient-to-br from-purple-600/10 to-transparent p-8 border-purple-500/20 relative overflow-hidden group">
                            <div className="relative z-10">
                                <h3 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.3em] mb-4">Intelligence Summary</h3>
                                <div className="space-y-6">
                                    <IntelligenceRow label="Bridge Leakage" value="0.04%" color="emerald" />
                                    <IntelligenceRow label="DEX Concentration" value="high" color="orange" />
                                    <IntelligenceRow label="NFT Circularity" value="14.2%" color="red" />
                                </div>
                                <button className="mt-8 flex items-center gap-2 text-[10px] font-black text-white uppercase tracking-widest hover:gap-3 transition-all">
                                    Download Evidence Report
                                    <ArrowUpRight className="h-3 w-3" />
                                </button>
                            </div>
                            <div className="absolute -bottom-6 -right-6 h-32 w-32 bg-purple-500/5 blur-3xl rounded-full group-hover:bg-purple-500/10 transition-all duration-1000" />
                        </div>
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    )
}

function BridgeStat({ label, value, trend }: any) {
    return (
        <div className="bg-black/20 rounded-2xl p-4 border border-white/5">
            <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">{label}</p>
            <div className="flex items-end justify-between">
                <p className="text-xl font-black text-white tracking-tighter">{value}</p>
                <span className={cn(
                    "text-[9px] font-black px-2 py-0.5 rounded",
                    trend.includes('+') ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                )}>
                    {trend}
                </span>
            </div>
        </div>
    )
}

function DeFiItem({ name, type, exposure, risk, color }: any) {
    const colorMap = {
        blue: 'bg-blue-500',
        purple: 'bg-purple-500',
        emerald: 'bg-emerald-500',
        red: 'bg-red-500'
    }

    return (
        <div className="flex items-center gap-4 group">
            <div className={cn("h-1 w-8 rounded-full opacity-20 group-hover:opacity-100 transition-opacity", colorMap[color as keyof typeof colorMap])} />
            <div className="flex-1">
                <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[11px] font-black text-white uppercase tracking-tight">{name}</span>
                    <span className="text-[9px] font-black text-slate-500 uppercase">{type}</span>
                </div>
                <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">Exposure: {exposure}</p>
            </div>
            <div className={cn(
                "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter",
                risk === 'Low' ? "bg-emerald-500/10 text-emerald-400" :
                risk === 'Medium' ? "bg-orange-500/10 text-orange-400" :
                "bg-red-500/10 text-red-400"
            )}>
                {risk}
            </div>
        </div>
    )
}

function NFTTransferItem({ collection, id, price, time, status }: any) {
    return (
        <div className="p-4 rounded-2xl bg-black/20 border border-white/5 hover:border-orange-500/20 transition-all cursor-pointer group">
            <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black text-white transition-colors group-hover:text-orange-400">{collection} <span className="text-slate-500">{id}</span></span>
                <span className="text-[9px] font-black text-slate-600 uppercase">{time}</span>
            </div>
            <div className="flex items-center justify-between">
                <p className="text-sm font-black text-white">{price}</p>
                <div className={cn(
                    "px-2 py-1 rounded text-[8px] font-black uppercase tracking-widest border",
                    status === 'CLEAN' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/10" :
                    status === 'WASH_DETECTION' ? "bg-red-500/10 text-red-400 border-red-500/20" :
                    "bg-orange-500/10 text-orange-400 border-orange-500/20"
                )}>
                    {status.replace('_', ' ')}
                </div>
            </div>
        </div>
    )
}

function IntelligenceRow({ label, value, color }: any) {
    const colorMap = {
        emerald: 'bg-emerald-500',
        orange: 'bg-orange-500',
        red: 'bg-red-500'
    }

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                <span className="text-slate-500">{label}</span>
                <span className="text-white">{value}</span>
            </div>
            <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className={cn("h-full rounded-full", colorMap[color as keyof typeof colorMap])} style={{ width: '40%' }} />
            </div>
        </div>
    )
}
