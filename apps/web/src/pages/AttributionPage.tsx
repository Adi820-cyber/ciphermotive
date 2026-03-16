import { useEffect, useRef, useState } from 'react'
import { Network } from 'vis-network'
import { 
    Fingerprint, 
    Search, 
    Filter, 
    ShieldAlert, 
    Database, 
    Zap,
    Users,
    Activity,
    Share2,
    Eye
} from 'lucide-react'
import { useAttributionStore } from '@/stores/attributionStore'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { cn } from '@/lib/utils'

export function AttributionPage() {
    const { 
        entities, 
        clusters, 
        selectedEntity, 
        fetchEntities, 
        fetchClusters, 
        selectEntity, 
    } = useAttributionStore()
    
    const visContainerRef = useRef<HTMLDivElement>(null)
    const [viewMode, setViewMode] = useState<'graph' | 'table'>('graph')

    useEffect(() => {
        fetchEntities()
        fetchClusters()
    }, [fetchEntities, fetchClusters])

    useEffect(() => {
        if (visContainerRef.current && viewMode === 'graph' && clusters.length > 0) {
            const data = {
                nodes: [
                    { id: 1, label: 'Entity A', group: 'exchange', title: 'Main Exchange Hub' },
                    { id: 2, label: 'Address 1', group: 'wallet' },
                    { id: 3, label: 'Address 2', group: 'wallet' },
                    { id: 4, label: 'Mixer Hub', group: 'mixer' },
                    { id: 5, label: 'Address 3', group: 'wallet' },
                ],
                edges: [
                    { from: 1, to: 2, arrows: 'to', label: '14.5 ETH' },
                    { from: 1, to: 3, arrows: 'to', label: '2.1 ETH' },
                    { from: 2, to: 4, arrows: 'to', color: { color: '#ef4444' } },
                    { from: 4, to: 5, arrows: 'to' },
                ]
            }

            const options = {
                nodes: {
                    shape: 'dot',
                    size: 16,
                    font: { size: 12, color: '#94a3b8', face: 'Inter' },
                    borderWidth: 2,
                    shadow: true
                },
                edges: {
                    width: 2,
                    color: { color: '#334155', highlight: '#3b82f6' },
                    font: { size: 10, align: 'middle', color: '#64748b' },
                    arrows: { to: { enabled: true, scaleFactor: 0.5 } },
                    smooth: { enabled: true, type: 'continuous', roundness: 0.5 }
                },
                groups: {
                    exchange: { color: { background: '#3b82f6', border: '#2563eb' } },
                    mixer: { color: { background: '#ef4444', border: '#dc2626' } },
                    wallet: { color: { background: '#10b981', border: '#059669' } }
                },
                physics: {
                    forceAtlas2Based: { gravitationalConstant: -26, centralGravity: 0.005, springLength: 230, springConstant: 0.18 },
                    maxVelocity: 146,
                    solver: 'forceAtlas2Based',
                    timestep: 0.35,
                    stabilization: { iterations: 150 }
                }
            }

            new Network(visContainerRef.current, data, options)
        }
    }, [viewMode, clusters])

    return (
        <ErrorBoundary>
            <div className="flex flex-col h-[calc(100vh-120px)] space-y-6 animate-in fade-in duration-700">
                {/* Header Area */}
                <div className="flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2.5 rounded-2xl bg-cyan-500/10 text-cyan-500 shadow-inner ring-1 ring-cyan-500/20">
                                <Fingerprint className="h-6 w-6" />
                            </div>
                            <h1 className="text-3xl font-black text-white tracking-tight">Entity Attribution Lab</h1>
                        </div>
                        <p className="text-slate-400 text-sm font-medium flex items-center gap-2">
                            <span className="flex h-1.5 w-1.5 rounded-full bg-cyan-500 animate-pulse" />
                            AI Clustering Engine Online • 1.4M Entities Indexed
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex bg-slate-900/50 rounded-xl border border-slate-800 p-1">
                            <button 
                                onClick={() => setViewMode('graph')}
                                className={cn(
                                    "px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all rounded-lg",
                                    viewMode === 'graph' ? "text-white bg-slate-800 shadow-lg" : "text-slate-500 hover:text-slate-300"
                                )}
                            >
                                <Share2 className="mr-2 h-3.3 w-3 inline" />
                                Graph View
                            </button>
                            <button 
                                onClick={() => setViewMode('table')}
                                className={cn(
                                    "px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all rounded-lg",
                                    viewMode === 'table' ? "text-white bg-slate-800 shadow-lg" : "text-slate-500 hover:text-slate-300"
                                )}
                            >
                                <Database className="mr-2 h-3 w-3 inline" />
                                Entity Table
                            </button>
                        </div>
                        <div className="h-10 w-[1px] bg-slate-800 mx-2" />
                        <button className="flex items-center gap-2 px-5 py-2.5 bg-brand-500 text-white text-[11px] font-black uppercase tracking-widest rounded-xl hover:bg-brand-600 transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                            <Zap className="h-4 w-4" />
                            Run Attribution
                        </button>
                    </div>
                </div>

                <div className="flex-1 grid grid-cols-12 gap-6 overflow-hidden">
                    {/* Discovery Feed / Entity List */}
                    <div className="col-span-3 flex flex-col space-y-4 overflow-hidden">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-cyan-500 transition-colors" />
                            <input 
                                type="text"
                                placeholder="SEARCH ENTITIES..." 
                                className="w-full bg-slate-900/40 border-slate-800/50 rounded-2xl pl-11 pr-4 py-4 text-[11px] font-black text-white focus:border-cyan-500/50 focus:ring-0 placeholder:text-slate-600 transition-all uppercase tracking-widest"
                            />
                        </div>

                        <div className="flex-1 bg-slate-900/40 rounded-3xl border border-slate-800/50 overflow-hidden flex flex-col">
                            <div className="p-5 border-b border-slate-800/50 flex items-center justify-between">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Discovered Entities</h3>
                                <Filter className="h-3 w-3 text-slate-500 cursor-pointer hover:text-white" />
                            </div>
                            <div className="flex-1 overflow-y-auto custom-scrollbar">
                                {entities.map((entity) => (
                                    <div 
                                        key={entity.id}
                                        onClick={() => selectEntity(entity.id)}
                                        className={cn(
                                            "p-5 border-b border-slate-800/30 cursor-pointer transition-all hover:bg-slate-800/20 group",
                                            selectedEntity?.id === entity.id && "bg-cyan-500/5 border-l-2 border-l-cyan-500"
                                        )}
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <span className={cn(
                                                "text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-tighter",
                                                entity.type === 'exchange' ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                                                entity.type === 'mixer' ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                                                "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                            )}>
                                                {entity.type}
                                            </span>
                                            <span className="text-[10px] font-black text-slate-500">{entity.confidence}% MATCH</span>
                                        </div>
                                        <h4 className="text-sm font-black text-white mb-1 group-hover:text-cyan-400 transition-colors">{entity.name}</h4>
                                        <div className="flex items-center gap-4 text-[9px] font-black text-slate-600 uppercase">
                                            <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {entity.address_count} Addr</span>
                                            <span className="flex items-center gap-1"><Activity className="h-3 w-3" /> {entity.risk_score} Risk</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Main Interaction Area (Graph/Table) */}
                    <div className="col-span-9 grid grid-cols-1 grid-rows-12 gap-6 overflow-hidden">
                        <div className="row-span-9 bg-slate-900/40 rounded-3xl border border-slate-800/50 relative overflow-hidden group">
                            {viewMode === 'graph' ? (
                                <>
                                    <div ref={visContainerRef} className="absolute inset-0" />
                                    {/* Graph Overlay UI */}
                                    <div className="absolute bottom-6 right-6 flex flex-col gap-2">
                                        <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-2xl flex items-center gap-6 shadow-2xl backdrop-blur-xl">
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-blue-500" />
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Exchange</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-red-500" />
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Mixer</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Wallet</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="absolute top-6 left-6 flex items-center gap-3">
                                        <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl text-cyan-500 backdrop-blur-md">
                                            <Eye className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-black text-white uppercase tracking-widest">Investigation Lab</h3>
                                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mt-0.5">Physical clustering of 4,028 nodes</p>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="p-8">
                                    <h2 className="text-white text-xl font-black mb-6 uppercase tracking-widest">Deep Entity Audit</h2>
                                    {/* Table implementation would go here */}
                                    <div className="text-slate-500 text-[11px] font-black uppercase tracking-[0.3em]">Full audit log view pending data population...</div>
                                </div>
                            )}
                        </div>

                        {/* Intelligence Feed / Selected Detail */}
                        <div className="row-span-3 grid grid-cols-2 gap-6 overflow-hidden">
                            <div className="bg-slate-900/40 rounded-3xl border border-slate-800/50 p-6 flex flex-col">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Knowledge Feed (OSINT)</h3>
                                <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1 pr-2">
                                    <OSINTItem source="Etherscan" label="Cluster Group B" data="Linked to 2024 Lazarus Group Outflow" status="Verified" />
                                    <OSINTItem source="Twitter" label="Entity Binance Hot" data="Reported maintenance activity detected" status="Live" />
                                    <OSINTItem source="MistTrack" label="Mixer Interaction" data="High-confidence Tornado Cash link detected" status="Critical" />
                                </div>
                            </div>
                            
                            <div className="bg-gradient-to-br from-cyan-600/10 to-transparent rounded-3xl border border-cyan-500/20 p-6 relative group overflow-hidden">
                                <div className="relative z-10 flex flex-col h-full">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.2em]">Active Profile</h3>
                                        <ShieldAlert className="h-4 w-4 text-cyan-500" />
                                    </div>
                                    <h2 className="text-2xl font-black text-white tracking-tighter mb-4">{selectedEntity?.name || 'SELECT ENTITY'}</h2>
                                    <div className="grid grid-cols-3 gap-4 mt-auto">
                                        <ProfileStat label="VOL" value={selectedEntity ? `${(selectedEntity.total_volume/1000).toFixed(1)}K` : '--'} />
                                        <ProfileStat label="CONF" value={selectedEntity ? `${selectedEntity.confidence}%` : '--'} />
                                        <ProfileStat label="RISK" value={selectedEntity ? selectedEntity.risk_score : '--'} />
                                    </div>
                                </div>
                                <div className="absolute -bottom-4 -right-4 h-24 w-24 bg-cyan-500/5 blur-3xl rounded-full group-hover:bg-cyan-500/10 transition-all duration-700" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    )
}

function OSINTItem({ source, label, data, status }: any) {
    return (
        <div className="flex items-center gap-4 group">
            <div className="h-2 w-2 rounded-full bg-slate-700 group-hover:bg-cyan-500 transition-colors shrink-0" />
            <div className="flex-1">
                <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[10px] font-black text-white tracking-tight">{label}</span>
                    <span className="text-[8px] font-black text-slate-500 uppercase">{source}</span>
                </div>
                <p className="text-[9px] text-slate-500 font-bold truncate tracking-tight">{data}</p>
            </div>
            <div className={cn(
                "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter",
                status === 'Critical' ? "bg-red-500/10 text-red-400" :
                status === 'Live' ? "bg-cyan-500/10 text-cyan-400" :
                "bg-slate-800 text-slate-400"
            )}>
                {status}
            </div>
        </div>
    )
}

function ProfileStat({ label, value }: { label: string, value: string | number }) {
    return (
        <div className="bg-black/20 rounded-2xl p-3 border border-white/5 transition-all hover:border-cyan-500/30">
            <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">{label}</p>
            <p className="text-lg font-black text-white tracking-tighter">{value}</p>
        </div>
    )
}
