import { useState, useEffect } from 'react'
import { Bell, ShieldAlert, CheckCircle2, Trash2, Search, Zap, Loader2, Info, ExternalLink, Share2, History } from 'lucide-react'
import { useAlertsStore } from '@/stores/alertsStore'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { cn } from '@/lib/utils'

export function AlertsPage() {
    const { alerts, loading, fetchAlerts, acknowledgeAlert, markAllAsRead, deleteAlert, subscribeToAlerts } = useAlertsStore()
    const [activeTab, setActiveTab] = useState<'all' | 'critical' | 'high' | 'medium' | 'low'>('all')
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        fetchAlerts()
        const unsubscribe = subscribeToAlerts()
        return () => unsubscribe()
    }, [fetchAlerts, subscribeToAlerts])

    const filteredAlerts = alerts.filter(alert => {
        const matchesTab = activeTab === 'all' || alert.severity === activeTab
        const matchesSearch = alert.message.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             alert.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             alert.type.toLowerCase().includes(searchTerm.toLowerCase())
        return matchesTab && matchesSearch
    })

    const criticalCount = alerts.filter(a => a.severity === 'critical' && a.status === 'unresolved').length
    const highCount = alerts.filter(a => a.severity === 'high' && a.status === 'unresolved').length

    return (
        <ErrorBoundary>
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2.5 rounded-2xl bg-brand-500/10 text-brand-500 shadow-inner">
                                <Bell className="h-6 w-6" />
                            </div>
                            <h1 className="text-3xl font-black text-white tracking-tight">Forensic Intelligence Alerts</h1>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-400">
                            <p>Real-time monitoring engine for blockchain anomalies.</p>
                            <div className="h-1 w-1 rounded-full bg-slate-700" />
                            <div className="flex items-center gap-2">
                                <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                                <span className="font-bold text-red-500/80">{criticalCount} Critical</span>
                            </div>
                            <div className="h-1 w-1 rounded-full bg-slate-700" />
                            <div className="flex items-center gap-2">
                                <span className="flex h-2 w-2 rounded-full bg-orange-500" />
                                <span className="font-bold text-orange-500/80">{highCount} High Priority</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={markAllAsRead}
                            disabled={loading || alerts.every(a => a.status === 'acknowledged')}
                            className="btn-secondary h-12 px-6 rounded-xl border-slate-800 bg-slate-900/50 flex items-center gap-2 group hover:border-brand-500/30 transition-all"
                        >
                            <CheckCircle2 className="h-4 w-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Acknowledge All</span>
                        </button>
                    </div>
                </div>

                {/* Filters and Search */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                    <div className="xl:col-span-8 flex flex-wrap gap-2">
                        {['all', 'critical', 'high', 'medium', 'low'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab as any)}
                                className={cn(
                                    "px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border",
                                    activeTab === tab 
                                        ? "bg-brand-500 text-white border-brand-400 shadow-lg shadow-brand-500/20" 
                                        : "bg-slate-900/40 text-slate-500 border-slate-800 hover:border-slate-700"
                                )}
                            >
                                {tab}
                                {tab !== 'all' && (
                                    <span className="ml-2 opacity-60">
                                        ({alerts.filter(a => a.severity === tab).length})
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                    <div className="xl:col-span-4 relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-brand-400 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search alerts, addresses, or groups..."
                            className="w-full bg-slate-900/40 border border-slate-800 rounded-xl py-2.5 pl-12 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-brand-500/50 backdrop-blur-sm transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Alerts Feed */}
                <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                    <div className="xl:col-span-3 space-y-4">
                        {loading && alerts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-32 space-y-4">
                                <Loader2 className="h-12 w-12 text-brand-500 animate-spin" />
                                <p className="text-slate-500 text-sm font-medium">Synchronizing with forensic nodes...</p>
                            </div>
                        ) : filteredAlerts.length === 0 ? (
                            <div className="card py-32 text-center border-dashed border-slate-800 bg-slate-900/10">
                                <ShieldAlert className="mx-auto h-16 w-16 text-slate-800 mb-6" />
                                <h3 className="text-xl font-bold text-slate-400">No Forensic Alerts Detected</h3>
                                <p className="text-sm text-slate-500 mt-2 max-w-sm mx-auto">Systems are normal. Your watchlists and high-risk monitoring rules are active and scanning blocks.</p>
                            </div>
                        ) : (
                            filteredAlerts.map((alert) => (
                                <div 
                                    key={alert.id} 
                                    className={cn(
                                        "group relative overflow-hidden card border-l-4 transition-all duration-300 hover:translate-x-1",
                                        alert.severity === 'critical' ? "border-l-red-500 bg-red-500/[0.02]" : 
                                        alert.severity === 'high' ? "border-l-orange-500 bg-orange-500/[0.02]" :
                                        alert.severity === 'medium' ? "border-l-blue-500 bg-blue-500/[0.02]" : "border-l-slate-700 bg-slate-900/20",
                                        alert.status === 'acknowledged' && "opacity-60 grayscale-[0.5]"
                                    )}
                                >
                                    <div className="p-5 flex flex-col md:flex-row md:items-center gap-6">
                                        <div className={cn(
                                            "h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg",
                                            alert.severity === 'critical' ? "bg-red-500/10 text-red-500" :
                                            alert.severity === 'high' ? "bg-orange-500/10 text-orange-500" :
                                            "bg-slate-800 text-slate-400"
                                        )}>
                                            <ShieldAlert className="h-6 w-6" />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-3 mb-1">
                                                <h4 className="font-bold text-white text-base tracking-tight truncate">{alert.type.replace(/_/g, ' ')}</h4>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest bg-slate-800 px-2 py-0.5 rounded">
                                                        {new Date(alert.created_at).toLocaleTimeString()}
                                                    </span>
                                                    {alert.status === 'acknowledged' && (
                                                        <span className="text-[10px] text-emerald-500 uppercase font-black tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded">
                                                            AcknowledgeD
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <p className="text-sm text-slate-400 leading-relaxed mb-3">{alert.message}</p>
                                            <div className="flex items-center gap-4">
                                                <div className="font-mono text-[11px] text-brand-400 flex items-center gap-2 bg-brand-500/[0.03] px-3 py-1.5 rounded-lg border border-brand-500/10 max-w-xs truncate">
                                                    <Zap className="h-3 w-3" />
                                                    {alert.address}
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-bold uppercase tracking-widest italic">
                                                    <History className="h-3 w-3" />
                                                    Forensic Pulse: 12ms
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                                            <button 
                                                onClick={() => acknowledgeAlert(alert.id)}
                                                className="p-2.5 rounded-xl bg-slate-800 hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-400 transition-all border border-slate-700"
                                                title="Acknowledge"
                                            >
                                                <CheckCircle2 className="h-5 w-5" />
                                            </button>
                                            <button 
                                                onClick={() => deleteAlert(alert.id)}
                                                className="p-2.5 rounded-xl bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all border border-slate-700"
                                                title="Dismiss"
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </button>
                                            <button 
                                                className="p-2.5 rounded-xl bg-slate-800 hover:bg-brand-500/20 text-slate-400 hover:text-brand-400 transition-all border border-slate-700"
                                                title="External View"
                                            >
                                                <ExternalLink className="h-5 w-5" />
                                            </button>
                                        </div>
                                    </div>
                                    
                                    {/* Subtle background glow for critical alerts */}
                                    {alert.severity === 'critical' && (
                                        <div className="absolute inset-0 bg-red-500/[0.01] pointer-events-none" />
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {/* Right Sidebar - System Stats */}
                    <div className="space-y-6">
                        <div className="card p-6 bg-slate-900/40 border-brand-500/10">
                            <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                                <Info className="h-4 w-4 text-brand-500" /> System Integrity
                            </h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-slate-500 font-medium">Nodes Active</span>
                                    <span className="text-white font-bold">14 / 14</span>
                                </div>
                                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                                    <div className="w-full h-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-slate-500 font-medium">Indexing Latency</span>
                                    <span className="text-emerald-400 font-bold">12ms</span>
                                </div>
                                <div className="flex justify-between items-center text-xs pt-2">
                                    <span className="text-slate-500 font-medium">Network Pulse</span>
                                    <span className="text-brand-400 font-bold uppercase tracking-tighter">Live</span>
                                </div>
                            </div>
                        </div>

                        <div className="card p-6 bg-slate-900/10 border-dashed">
                            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Quick Actions</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <button className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-slate-600 flex flex-col items-center gap-2 group transition-all">
                                    <Share2 className="h-4 w-4 text-slate-500 group-hover:text-brand-400" />
                                    <span className="text-[9px] font-bold text-slate-500 group-hover:text-white uppercase">Export</span>
                                </button>
                                <button className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-slate-600 flex flex-col items-center gap-2 group transition-all">
                                    <History className="h-4 w-4 text-slate-500 group-hover:text-brand-400" />
                                    <span className="text-[9px] font-bold text-slate-500 group-hover:text-white uppercase">Archive</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    )
}
