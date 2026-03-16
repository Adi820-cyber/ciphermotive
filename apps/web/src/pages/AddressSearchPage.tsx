import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Loader2 } from 'lucide-react'
import { api } from '@/lib/api'

export function AddressSearchPage() {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!query) return

        // Quick address format check
        const isBtc = query.startsWith('1') || query.startsWith('3') || query.startsWith('bc1')
        const isEth = query.startsWith('0x')

        // If it's a full exact address, jump directly
        if ((isBtc && query.length > 25) || (isEth && query.length === 42)) {
            navigate(`/address/${isEth ? 'ethereum' : 'bitcoin'}/${query}`)
            return
        }

        // Otherwise, perform search
        setLoading(true)
        try {
            const res = await api.get(`/addresses/search?q=${encodeURIComponent(query)}`)
            setResults(res.data.results)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-4 pt-12">
                <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-blue-500">
                    Global Address Intelligence
                </h1>
                <p className="text-lg text-slate-400">Search by BTC/ETH address, transaction hash, or entity name.</p>
            </div>

            <form onSubmit={handleSearch} className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="h-6 w-6 text-slate-500 group-focus-within:text-brand-500 transition-colors" />
                </div>
                <input
                    type="text"
                    className="w-full h-16 pl-14 pr-4 rounded-xl border border-slate-700 bg-slate-800/50 text-xl text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent focus:bg-slate-800 transition-all shadow-xl"
                    placeholder="Enter 0x..., bc1..., or entity name"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <button
                    type="submit"
                    className="absolute right-2 top-2 bottom-2 btn-primary px-6 rounded-lg font-semibold text-lg"
                >
                    {loading ? <Loader2 className="animate-spin h-5 w-5" /> : 'Search'}
                </button>
            </form>

            {results.length > 0 && (
                <div className="mt-8 space-y-4">
                    <h3 className="text-xl font-semibold text-white">Search Results</h3>
                    {results.map((r, i) => (
                        <div
                            key={i}
                            onClick={() => navigate(`/address/${r.blockchain}/${r.address}`)}
                            className="card flex items-center justify-between cursor-pointer hover:border-brand-500/50 transition-colors group"
                        >
                            <div>
                                <div className="font-mono text-lg text-brand-300 group-hover:text-brand-400 transition-colors">
                                    {r.address}
                                </div>
                                <div className="text-sm text-slate-400 mt-1 capitalize inline-flex items-center gap-2">
                                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-xs">{r.blockchain}</span>
                                    {r.entity_name && <span>Entity: <span className="text-white">{r.entity_name}</span></span>}
                                </div>
                            </div>
                            {r.risk_score && (
                                <div className="text-right">
                                    <div className={`text-xl font-bold ${r.risk_score > 70 ? 'text-red-500' : 'text-green-500'}`}>
                                        {r.risk_score} <span className="text-xs text-slate-500 block">Risk Score</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
