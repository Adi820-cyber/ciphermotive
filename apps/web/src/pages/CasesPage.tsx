import { useState, useEffect } from 'react'
import { Briefcase, Plus, FolderOpen, Search, Filter, Trash2, Archive } from 'lucide-react'
import { useCasesStore } from '@/stores/casesStore'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { cn } from '@/lib/utils'

export function CasesPage() {
    const { cases, loading, fetchCases, createCase, deleteCase, filters, setFilters } = useCasesStore()
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [newCaseData, setNewCaseData] = useState({ title: '', description: '' })
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        fetchCases()
    }, [fetchCases, filters])

    const handleCreateSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newCaseData.title.trim()) return
        await createCase(newCaseData)
        setIsCreateModalOpen(false)
        setNewCaseData({ title: '', description: '' })
    }

    const filteredCases = cases.filter(c => 
        c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.description.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <ErrorBoundary>
            <div className="space-y-8 animate-in fade-in duration-500">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-brand-500/10 text-brand-500">
                                <Briefcase className="h-6 w-6" />
                            </div>
                            Investigative Case Management
                        </h1>
                        <p className="text-sm text-slate-400 mt-1">Centralized platform for tracking illicit fund flow investigations.</p>
                    </div>
                    <button 
                        onClick={() => setIsCreateModalOpen(true)}
                        className="btn-primary h-11 px-6 flex items-center justify-center gap-2 group shadow-lg shadow-brand-500/10"
                    >
                        <Plus className="h-5 w-5 group-hover:rotate-90 transition-transform duration-300" /> 
                        <span className="font-bold uppercase text-xs tracking-widest">Initiate New Case</span>
                    </button>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-brand-400 transition-colors" />
                        <input
                            type="text"
                            placeholder="Find cases by title, description, or tag..."
                            className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-brand-500/50 focus:border-brand-500/50 transition-all backdrop-blur-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <select 
                            className="bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-300 focus:outline-none focus:ring-1 focus:ring-brand-500/50"
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                        >
                            <option value="">All Statuses</option>
                            <option value="open">Active Cases</option>
                            <option value="closed">Closed Intelligence</option>
                            <option value="archived">Archived</option>
                        </select>
                        <button className="btn-secondary px-4 rounded-xl border-slate-800 bg-slate-900/50">
                            <Filter className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {loading && cases.length === 0 ? (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map(i => <div key={i} className="h-56 bg-slate-900/40 rounded-2xl animate-pulse border border-slate-800" />)}
                    </div>
                ) : filteredCases.length === 0 ? (
                    <div className="card py-24 text-center border-dashed border-slate-800 bg-slate-900/20">
                        <div className="h-20 w-20 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-600">
                            <FolderOpen className="h-10 w-10" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-400">No matching investigations</h3>
                        <p className="text-sm text-slate-500 mt-1 mb-8 max-w-xs mx-auto">Try adjusting your filters or initiate a new forensic case to start tracking.</p>
                        <button 
                            onClick={() => setIsCreateModalOpen(true)}
                            className="text-xs font-bold text-brand-400 underline decoration-brand-500/30 underline-offset-4 hover:text-brand-300 transition-colors"
                        >
                            Create Case Now
                        </button>
                    </div>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {filteredCases.map(c => (
                            <div 
                                key={c.id} 
                                className="group card hover:border-slate-600 transition-all duration-300 bg-slate-900/40 hover:bg-slate-800/30 relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="p-1.5 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors">
                                        <Archive className="h-4 w-4" />
                                    </button>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); deleteCase(c.id); }}
                                        className="p-1.5 hover:bg-red-500/10 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>

                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={cn(
                                            "text-[10px] font-black uppercase tracking-[0.15em] px-2.5 py-1 rounded-md border",
                                            c.status === 'open' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-slate-800 text-slate-400 border-slate-700'
                                        )}>
                                            {c.status || 'Active'}
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-brand-400 transition-colors line-clamp-1">{c.title}</h3>
                                    <p className="text-sm text-slate-400 line-clamp-2 min-h-[40px] leading-relaxed">{c.description || 'No description provided for this investigation.'}</p>
                                    
                                    <div className="mt-6 pt-6 border-t border-slate-800/50 flex items-center justify-between">
                                        <div className="flex -space-x-2">
                                            {[1, 2, 3].map(i => (
                                                <div key={i} className="h-6 w-6 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-[8px] font-bold text-slate-500">
                                                    {i === 3 ? '+' + (c.address_count || 0) : ''}
                                                </div>
                                            ))}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                            <span className="h-1 w-1 rounded-full bg-slate-600" />
                                            {c.updated_at ? new Date(c.updated_at).toLocaleDateString() : 'A moment ago'}
                                        </div>
                                    </div>
                                </div>
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-brand-500/20 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                            </div>
                        ))}
                    </div>
                )}

                {/* Create Case Modal */}
                {isCreateModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-sm bg-slate-950/60 animate-in fade-in duration-300">
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-8 transform animate-in zoom-in-95 duration-300">
                            <h2 className="text-xl font-bold text-white mb-2">Initiate New Investigation</h2>
                            <p className="text-sm text-slate-500 mb-8">Set up your workspace to track fund flow forensics.</p>
                            
                            <form onSubmit={handleCreateSubmit} className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Case Title</label>
                                    <input 
                                        autoFocus
                                        className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-brand-500"
                                        placeholder="E.g., North Korean fund propagation..."
                                        value={newCaseData.title}
                                        onChange={e => setNewCaseData({ ...newCaseData, title: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Detailed Context</label>
                                    <textarea 
                                        className="w-full bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-brand-500 min-h-[120px]"
                                        placeholder="Describe the scope of the investigation, key alerts, or expected entities..."
                                        value={newCaseData.description}
                                        onChange={e => setNewCaseData({ ...newCaseData, description: e.target.value })}
                                    />
                                </div>
                                
                                <div className="flex gap-3 pt-4">
                                    <button 
                                        type="button" 
                                        onClick={() => setIsCreateModalOpen(false)}
                                        className="flex-1 btn-secondary h-12 uppercase text-[10px] font-bold tracking-widest"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={loading}
                                        className="flex-1 btn-primary h-12 uppercase text-[10px] font-bold tracking-widest shadow-lg shadow-brand-500/20"
                                    >
                                        {loading ? 'Processing...' : 'Start Case'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </ErrorBoundary>
    )
}
