import { useState, useEffect, useRef } from 'react'
import { Search, Loader2, User, Bell, Command, ShieldCheck, Activity } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useUIStore } from '@/stores/uiStore'
import { useAlertsStore } from '@/stores/alertsStore'
import { wsManager } from '@/lib/wsManager'
import { useDebounce } from '@/hooks/useDebounce'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

export function DashboardHeader() {
    const [searchQuery, setSearchQuery] = useState('')
    const [results, setResults] = useState<any[]>([])
    const [isSearching, setIsSearching] = useState(false)
    const [showResults, setShowResults] = useState(false)
    const debouncedSearch = useDebounce(searchQuery, 300)
    const searchRef = useRef<HTMLDivElement>(null)
    
    const { wsConnected, setWSConnected } = useUIStore()
    const { alerts } = useAlertsStore()
    const navigate = useNavigate()

    const unreadCount = alerts.filter(a => a.status === 'unresolved').length

    useEffect(() => {
        const onConnect = () => setWSConnected(true)
        const onDisconnect = () => setWSConnected(false)

        wsManager.on('connect', onConnect)
        wsManager.on('disconnect', onDisconnect)
        
        const handleClickOutside = (e: MouseEvent) => {
            if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
                setShowResults(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        
        return () => {
            wsManager.off('connect', onConnect)
            wsManager.off('disconnect', onDisconnect)
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [setWSConnected])

    useEffect(() => {
        const performSearch = async () => {
            if (debouncedSearch.length < 3) {
                setResults([])
                setShowResults(false)
                return
            }

            setIsSearching(true)
            setShowResults(true)
            try {
                const res = await api.get(`/addresses/search?q=${encodeURIComponent(debouncedSearch)}&limit=5`)
                setResults(res.data.results || [])
            } catch (err) {
                console.error('Search error:', err)
                setResults([])
            } finally {
                setIsSearching(false)
            }
        }

        performSearch()
    }, [debouncedSearch])

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (searchQuery.trim()) {
            setShowResults(false)
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`)
        }
    }

    const handleResultClick = (result: any) => {
        setShowResults(false)
        setSearchQuery('')
        navigate(`/address/${result.blockchain}/${result.address}`)
    }

    return (
        <header className="h-20 border-b border-slate-800/60 bg-[#070b14]/80 backdrop-blur-xl sticky top-0 z-[100] px-8 flex items-center justify-between shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
            <div className="flex-1 max-w-2xl relative" ref={searchRef}>
                <form onSubmit={handleSearchSubmit} className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none transition-all group-focus-within:translate-x-1">
                        <Search className="h-4 w-4 text-slate-500 group-focus-within:text-brand-400" />
                        <div className="h-4 w-px bg-slate-700 mx-1 hidden group-focus-within:block" />
                    </div>
                    <input
                        type="text"
                        placeholder="SEARCH INTELLIGENCE ARCHIVE..."
                        className="w-full bg-slate-900/60 border border-slate-700/50 rounded-2xl py-3 pl-12 pr-16 text-xs font-mono tracking-widest text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500/30 transition-all shadow-inner"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value)
                            if (e.target.value.length >= 3) setShowResults(true)
                        }}
                        onFocus={() => searchQuery.length >= 3 && setShowResults(true)}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        {isSearching ? (
                            <Loader2 className="h-4 w-4 text-brand-400 animate-spin" />
                        ) : (
                            <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-950/80 border border-slate-800 rounded-lg opacity-40 group-focus-within:opacity-100 transition-opacity">
                                <Command className="h-3 w-3 text-slate-500" />
                                <span className="text-[10px] font-black text-slate-500">K</span>
                            </div>
                        )}
                    </div>
                </form>

                {/* Search Results Dropdown */}
                {showResults && (debouncedSearch.length >= 3) && (
                    <div className="glass-card absolute top-full left-0 right-0 mt-3 border-slate-700/50 shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="p-3 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-2 flex items-center gap-2">
                                <Activity className="h-3 w-3" /> Relevant Intelligence
                            </span>
                            {isSearching && <span className="text-[10px] text-brand-400 font-black animate-pulse uppercase tracking-widest">Scanning...</span>}
                        </div>
                        <div className="max-h-[400px] overflow-y-auto p-2 bg-[#0b1121]/50 backdrop-blur-xl">
                            {results.length > 0 ? (
                                results.map((r, i) => (
                                    <button
                                        key={i}
                                        onClick={() => handleResultClick(r)}
                                        className="group w-full text-left p-4 rounded-xl hover:bg-brand-500/5 flex items-center gap-4 transition-all border border-transparent hover:border-brand-500/20 mb-1"
                                    >
                                        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 group-hover:bg-brand-500/10 group-hover:border-brand-500/20 transition-all">
                                            {r.entity_name ? <User className="h-4 w-4 text-brand-500" /> : <ShieldCheck className="h-4 w-4 text-blue-500" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-black text-white truncate uppercase tracking-tighter group-hover:text-brand-400 transition-colors">
                                                {r.entity_name || 'Anonymous Endpoint'}
                                            </p>
                                            <p className="text-[10px] font-mono text-slate-500 truncate mt-0.5 group-hover:text-slate-400">
                                                {r.address}
                                            </p>
                                        </div>
                                        <div className="text-[9px] font-black text-slate-500 uppercase px-2 py-1 rounded-md bg-slate-950 border border-slate-800 group-hover:text-brand-400 group-hover:border-brand-500/20 transition-all">
                                            {r.blockchain}
                                        </div>
                                    </button>
                                ))
                            ) : !isSearching && (
                                <div className="py-12 text-center">
                                    <p className="text-sm font-black text-slate-600 uppercase tracking-widest">No Intelligence Records Found</p>
                                    <p className="text-[10px] text-slate-700 mt-2 uppercase">Validate input string or adjust search parameters</p>
                                </div>
                            )}
                        </div>
                        <button 
                            onClick={handleSearchSubmit}
                            className="w-full p-3 text-center text-[10px] text-brand-400 hover:bg-brand-500/10 font-black uppercase tracking-[0.2em] border-t border-slate-800 bg-slate-950/20 backdrop-blur-md transition-all"
                        >
                            Open Global Search Console
                        </button>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-6">
                <div className={cn(
                    "hidden lg:flex items-center gap-2.5 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.1em] border transition-all duration-700",
                    wsConnected 
                        ? "bg-emerald-500/5 text-emerald-500 border-emerald-500/20 shadow-[inset_0_0_10px_rgba(16,185,129,0.05)]" 
                        : "bg-red-500/5 text-red-500 border-red-500/20"
                )}>
                    <div className={cn("h-1.5 w-1.5 rounded-full", wsConnected ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse" : "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]")} />
                    {wsConnected ? "Operational Integrity" : "Link Interrupted"}
                </div>
                
                <div className="flex items-center gap-2">
                    <HeaderAction icon={<Bell className={cn("h-4 w-4", unreadCount > 0 ? "text-brand-500" : "text-slate-500")} />} onClick={() => navigate('/alerts')} badge={unreadCount} />
                    <HeaderAction icon={<User className="h-4 w-4 text-slate-500" />} />
                </div>
            </div>
        </header>
    )
}

function HeaderAction({ icon, onClick, badge }: { icon: any, onClick?: () => void, badge?: number }) {
    return (
        <div className="relative group">
            <button 
                onClick={onClick}
                className="h-10 w-10 glass-card flex items-center justify-center border-slate-800 text-white hover:border-brand-500/30 hover:bg-brand-500/5 transition-all shadow-xl"
            >
                {icon}
            </button>
            {badge !== undefined && badge > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-4 min-w-[16px] px-1 rounded-full bg-brand-500 text-[9px] font-black text-white flex items-center justify-center shadow-[0_0_10px_rgba(59,130,246,0.5)] border border-slate-950 animate-in zoom-in duration-300">
                    {badge > 9 ? '9+' : badge}
                </span>
            )}
        </div>
    )
}
