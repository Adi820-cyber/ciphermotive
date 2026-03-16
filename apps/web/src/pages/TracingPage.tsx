import { useState, useRef, useEffect } from 'react'
import { Network, Play, Download, ZoomIn, ZoomOut, RefreshCw, Layers, ChevronRight, Info, Search, ShieldAlert, History, Settings } from 'lucide-react'
import { useAddressStore } from '@/stores/addressStore'
import { Network as VisNetwork } from 'vis-network'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { cn } from '@/lib/utils'

export function TracingPage() {
    const [addressInput, setAddressInput] = useState('')
    const [blockchain, setBlockchain] = useState('bitcoin')
    const [direction, setDirection] = useState('forward')
    const [depth, setDepth] = useState(2)
    const [selectedNode, setSelectedNode] = useState<any>(null)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    const { currentGraph, loading, fetchTrace, clearCurrentData } = useAddressStore()
    const container = useRef<HTMLDivElement>(null)
    const networkInstance = useRef<any>(null)

    useEffect(() => {
        return () => {
            clearCurrentData()
            if (networkInstance.current) {
                networkInstance.current.destroy()
            }
        }
    }, [clearCurrentData])

    useEffect(() => {
        if (container.current && currentGraph?.nodes && currentGraph?.edges) {
            const nodes = currentGraph.nodes.map((n: any) => ({
                id: n.id,
                label: n.entity_name || n.id.substring(0, 8) + '...',
                title: `Address: ${n.id}\nRisk: ${n.risk_score || 'N/A'}\nEntity: ${n.entity_name || 'Unknown'}`,
                color: {
                    background: n.risk_score > 70 ? '#ef4444' : n.risk_score > 40 ? '#f97316' : '#10b981',
                    border: '#0f172a',
                    highlight: { background: '#3b82f6', border: '#ffffff' },
                    hover: { background: '#2563eb', border: '#ffffff' }
                },
                shadow: {
                    enabled: true,
                    color: n.risk_score > 70 ? 'rgba(239, 68, 68, 0.4)' : 'rgba(16, 185, 129, 0.2)',
                    size: 15,
                    x: 0,
                    y: 0
                },
                shape: 'dot',
                size: n.id === addressInput ? 35 : 25,
                font: { color: '#f8fafc', size: 12, face: 'Inter', weight: '700' },
                borderWidth: 2,
                margin: 10
            }))

            const edges = currentGraph.edges.map((e: any) => ({
                from: e.source,
                to: e.target,
                label: e.value ? `${e.value.toFixed(4)}` : '',
                font: { align: 'middle', size: 10, color: '#64748b', strokeWidth: 0, face: 'JetBrains Mono' },
                arrows: {
                    to: { enabled: true, scaleFactor: 0.8, type: 'arrow' }
                },
                color: { color: '#334155', highlight: '#3b82f6', opacity: 0.4 },
                smooth: { type: 'cubicBezier', roundness: 0.5 },
                width: 2,
                hoverWidth: 1.5
            }))

            const graphData = { nodes, edges }
            const options = {
                physics: {
                    stabilization: { iterations: 150 },
                    barnesHut: { 
                        gravitationalConstant: -3000,
                        centralGravity: 0.2,
                        springLength: 120,
                        springConstant: 0.04,
                        damping: 0.09
                    }
                },
                interaction: { 
                    hover: true, 
                    tooltipDelay: 100,
                    zoomView: true,
                    selectable: true,
                    multiselect: true
                },
                nodes: {
                    chosen: {
                        node: (values: any) => {
                            values.borderWidth = 4
                            values.borderColor = '#ffffff'
                            values.shadowSize = 30
                        }
                    }
                }
            }

            if (networkInstance.current) {
                networkInstance.current.setData({ nodes: graphData.nodes as any, edges: graphData.edges as any })
            } else {
                networkInstance.current = new VisNetwork(container.current, graphData as any, options as any)
                
                networkInstance.current.on('selectNode', (params: any) => {
                    const nodeId = params.nodes[0]
                    const node = currentGraph.nodes.find((n: any) => n.id === nodeId)
                    setSelectedNode(node)
                    setIsSidebarOpen(true)
                })

                networkInstance.current.on('deselectNode', () => {
                    setSelectedNode(null)
                    setIsSidebarOpen(false)
                })
            }
        }
    }, [currentGraph])

    const handleTrace = () => {
        if (!addressInput) return
        fetchTrace(direction, blockchain, addressInput, depth)
    }

    const resetZoom = () => {
        if (networkInstance.current) {
            networkInstance.current.fit({ animation: true })
        }
    }

    return (
        <ErrorBoundary>
            <div className="relative h-[calc(100vh-6rem)] w-full overflow-hidden bg-[#020617] rounded-3xl border border-slate-800/80 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                {/* Lab Background Grid */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:40px_40px] opacity-[0.15]" />
                
                {/* Floating Top Bar (Unified Lab Controls) */}
                <div className="absolute top-6 left-6 right-6 z-20 pointer-events-none">
                    <div className="flex flex-col lg:flex-row gap-4 pointer-events-auto">
                        <div className="glass-card flex-1 flex items-center p-2 gap-2 border-slate-700/50 shadow-2xl">
                            <div className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-3 flex-1 min-w-0">
                                <Search className="h-4 w-4 text-slate-500" />
                                <input
                                    className="bg-transparent border-none outline-none text-sm text-white font-mono flex-1 placeholder:text-slate-700 uppercase"
                                    placeholder="INITIATE INVESTIGATION: ENTER ADDRESS"
                                    value={addressInput}
                                    onChange={e => setAddressInput(e.target.value)}
                                />
                            </div>
                            
                            <div className="hidden sm:flex gap-1 h-10 p-1 bg-slate-950/50 border border-slate-800 rounded-xl">
                                <LabSelect value={blockchain} onChange={setBlockchain} options={['Bitcoin', 'Ethereum', 'Solana']} />
                                <div className="w-px h-full bg-slate-800 mx-1" />
                                <LabSelect value={direction} onChange={setDirection} options={['Forward', 'Backward']} />
                                <div className="w-px h-full bg-slate-800 mx-1" />
                                <div className="flex items-center gap-2 px-3">
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Hops</span>
                                    <input 
                                        type="number" 
                                        value={depth} 
                                        onChange={e => setDepth(Number(e.target.value))} 
                                        className="w-8 bg-transparent text-sm font-black text-brand-400 outline-none"
                                        min={1} max={5}
                                    />
                                </div>
                            </div>

                            <button 
                                onClick={handleTrace}
                                disabled={loading || !addressInput}
                                className={cn(
                                    "h-10 px-6 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] transition-all flex items-center gap-2",
                                    loading ? "bg-slate-800 text-slate-500" : "bg-brand-500 text-white hover:bg-brand-400 shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                                )}
                            >
                                {loading ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Play className="h-3 w-3" />}
                                {loading ? 'Computing' : 'Execute Trace'}
                            </button>
                        </div>

                        <div className="flex gap-2">
                            <LabIconButton icon={<RotateCw className="h-4 w-4" />} onClick={() => clearCurrentData()} label="Reset" />
                            <LabIconButton icon={<Settings className="h-4 w-4" />} label="Configure" />
                            <LabIconButton icon={<Download className="h-4 w-4" />} label="Export" />
                        </div>
                    </div>
                </div>

                {/* Graph Canvas */}
                <div className="w-full h-full relative cursor-crosshair">
                    <div ref={container} className="w-full h-full" />
                    
                    {!loading && !currentGraph && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="text-center space-y-4 animate-in fade-in zoom-in duration-1000">
                                <div className="relative group">
                                    <div className="absolute inset-0 bg-brand-500/20 blur-3xl rounded-full group-hover:bg-brand-500/30 transition-all" />
                                    <Network className="h-24 w-24 mx-auto text-slate-800 relative z-10" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black tracking-tighter text-slate-700 uppercase">Forensic Lab Ready</h2>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.3em] mt-2">Awaiting Input Stream</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {loading && (
                        <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-10">
                            <div className="flex flex-col items-center gap-6">
                                <div className="relative">
                                    <div className="h-20 w-20 rounded-full border-t-2 border-brand-500 animate-[spin_0.6s_linear_infinite]" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="h-10 w-10 rounded-full bg-brand-500/20 animate-pulse" />
                                    </div>
                                </div>
                                <div className="space-y-1 text-center">
                                    <p className="text-xs font-black text-brand-400 uppercase tracking-[0.4em]">Propagating Signal</p>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Traversing 180M+ indexed relations</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Left Controls Overlay */}
                <div className="absolute bottom-6 left-6 z-20 flex gap-2">
                    <div className="glass-card flex p-1 gap-1 border-slate-700/50">
                        <ZoomControl onClick={() => networkInstance.current?.zoomIn()} icon={<ZoomIn className="h-4 w-4" />} />
                        <ZoomControl onClick={() => networkInstance.current?.zoomOut()} icon={<ZoomOut className="h-4 w-4" />} />
                        <ZoomControl onClick={resetZoom} icon={<Layers className="h-4 w-4" />} />
                    </div>
                </div>

                {/* Bottom Temporal Slider (Placeholder for Forensic Timeline) */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 w-[400px] glass-card p-4 border-slate-700/50 shadow-2xl">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <History className="h-3 w-3 text-brand-400" />
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Temporal Analysis</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">2024-03-14 12:00 UTC</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-950 rounded-full relative overflow-hidden ring-1 ring-slate-800">
                        <div className="absolute top-0 left-0 h-full w-2/3 bg-brand-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                    </div>
                </div>

                {/* Right Side Analysis Sidebar */}
                <div className={cn(
                    "absolute top-6 bottom-6 right-6 w-80 z-30 transition-all duration-500 translate-x-[120%] lg:translate-x-0 group",
                    isSidebarOpen && "translate-x-0"
                )}>
                    <div className="glass-card h-full flex flex-col border-slate-700/50 shadow-[-20px_0_50px_rgba(0,0,0,0.5)] overflow-hidden">
                        <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Info className="h-4 w-4 text-brand-400" />
                                <h3 className="text-[10px] font-black text-white uppercase tracking-widest">Node Analysis</h3>
                            </div>
                            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden h-6 w-6 rounded-md hover:bg-slate-800 flex items-center justify-center">
                                <ChevronRight className="h-4 w-4 text-slate-500" />
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-6 space-y-8">
                            {selectedNode ? (
                                <>
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Forensic Identity</p>
                                        <h4 className="text-lg font-mono font-black text-white break-all leading-tight">{selectedNode.id}</h4>
                                        <div className="flex items-center gap-2 mt-2">
                                            <span className="px-2 py-0.5 bg-brand-500/10 border border-brand-500/20 text-brand-400 rounded-md text-[9px] font-black uppercase tracking-widest">
                                                {selectedNode.entity_name || 'Anonymous'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800/50">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Risk Intelligence</p>
                                        <div className="flex items-end gap-3">
                                            <span className={cn(
                                                "text-4xl font-black tabular-nums transition-colors",
                                                selectedNode.risk_score > 60 ? "text-red-500" : "text-emerald-500"
                                            )}>{selectedNode.risk_score || 0}</span>
                                            <div className="flex flex-col mb-1">
                                                <span className="text-[9px] font-black text-slate-600 uppercase">Scale 0-100</span>
                                                <div className="h-1 w-20 bg-slate-800 rounded-full overflow-hidden mt-1">
                                                    <div 
                                                        className={cn("h-full", selectedNode.risk_score > 60 ? "bg-red-500" : "bg-emerald-500")} 
                                                        style={{ width: `${selectedNode.risk_score || 0}%` }} 
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <LabMetric label="Asset Volume" value="442.18 BTC" />
                                        <LabMetric label="Inflow Intensity" value="High" color="text-brand-400" />
                                        <LabMetric label="Mixer Proximity" value="Direct" color="text-red-400" />
                                        <LabMetric label="DEX Usage" value="Frequent" />
                                    </div>

                                    <button className="w-full py-3 bg-brand-500/10 border border-brand-500/20 text-brand-400 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-500/20 transition-all flex items-center justify-center gap-2">
                                        View Full Profile <ChevronRight className="h-3 w-3" />
                                    </button>
                                </>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center opacity-30 select-none">
                                    <ShieldAlert className="h-12 w-12 text-slate-500 mb-4" />
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Select Node to <br/>Initialize Inspection</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    )
}

function LabSelect({ value, onChange, options }: { value: string, onChange: (v: any) => void, options: string[] }) {
    return (
        <select 
            value={value} 
            onChange={e => onChange(e.target.value.toLowerCase())}
            className="bg-transparent border-none text-[10px] font-black text-slate-400 uppercase tracking-widest outline-none px-2 cursor-pointer hover:text-white transition-colors"
        >
            {options.map(o => <option key={o} value={o.toLowerCase()} className="bg-slate-950">{o}</option>)}
        </select>
    )
}

function LabIconButton({ icon, onClick, label }: { icon: any, onClick?: () => void, label: string }) {
    return (
        <button 
            onClick={onClick}
            className="h-12 w-12 glass-card flex items-center justify-center border-slate-700/50 text-slate-500 hover:text-white hover:border-slate-600 transition-all shadow-xl group relative"
        >
            {icon}
            <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-slate-950 border border-slate-800 text-[8px] font-black uppercase px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-all whitespace-nowrap tracking-tighter">
                {label}
            </span>
        </button>
    )
}

function ZoomControl({ icon, onClick }: { icon: any, onClick: () => void }) {
    return (
        <button 
            onClick={onClick}
            className="h-8 w-8 rounded-lg hover:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-white transition-all"
        >
            {icon}
        </button>
    )
}

function LabMetric({ label, value, color }: { label: string, value: string, color?: string }) {
    return (
        <div className="flex justify-between items-center bg-slate-950/30 p-3 rounded-xl border border-slate-800/30">
            <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{label}</span>
            <span className={cn("text-[11px] font-black uppercase tracking-tight", color || "text-white")}>{value}</span>
        </div>
    )
}

function RotateCw(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  )
}
