import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'
import { KeyRound, Mail, AlertCircle } from 'lucide-react'

export function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const login = useAuthStore((s) => s.login)
    const navigate = useNavigate()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const res = await api.post('/auth/login', { email, password })
            login(res.data.access_token, res.data.refresh_token, { email })
            navigate('/')
        } catch (err: any) {
            setError(err.response?.data?.error || 'Login failed. Please check credentials.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="card w-full shadow-2xl">
            <h2 className="text-2xl font-semibold text-white mb-6">Sign In</h2>

            {error && (
                <div className="mb-4 flex items-center gap-2 rounded-md bg-red-500/10 p-3 text-sm text-red-500 border border-red-500/20">
                    <AlertCircle className="h-4 w-4" />
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Mail className="h-5 w-5 text-slate-500" />
                        </div>
                        <input
                            type="email"
                            required
                            className="input-field pl-10"
                            placeholder="agent@cyphermotive.io"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <KeyRound className="h-5 w-5 text-slate-500" />
                        </div>
                        <input
                            type="password"
                            required
                            className="input-field pl-10"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full mt-6"
                >
                    {loading ? 'Authenticating...' : 'Sign In'}
                </button>

                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-slate-800"></span>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-slate-900 px-2 text-slate-500">Or explore as guest</span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        login('demo-token', 'demo-refresh-token', { email: 'admin@cyphermotive.io', role: 'admin' })
                        navigate('/')
                    }}
                    className="btn-secondary w-full"
                >
                    Demo Access (No Backend)
                </button>

                <p className="mt-4 text-center text-xs text-slate-500">
                    Default credentials: <span className="text-slate-400">admin@cyphermotive.io</span> / <span className="text-slate-400">admin123</span>
                </p>
            </form>
        </div>
    )
}
