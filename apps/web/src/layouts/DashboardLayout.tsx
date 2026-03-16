import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { DashboardHeader } from '../components/layout/DashboardHeader'
import { wsManager } from '../lib/wsManager'
import { useEffect } from 'react'
import {
    LayoutDashboard,
    Search,
    Network,
    Briefcase,
    Bell,
    Settings,
    Rss,
    LogOut,
    ShieldCheck,
    Cpu,
    Globe,
    TrendingUp,
    Fingerprint,
    Share2,
    Shield
} from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import { useAlertsStore } from '../stores/alertsStore'
import { cn } from '@/lib/utils'

const navigation = [
    { name: 'Dashboard', to: '/', icon: LayoutDashboard },
    { name: 'Search', to: '/search', icon: Search },
    { name: 'Tracing', to: '/tracing', icon: Network },
    { name: 'Attribution', to: '/attribution', icon: Fingerprint },
    { name: 'Deep Tracking', to: '/deep-tracking', icon: Share2 },
    { name: 'Intelligence', icon: Rss, to: '/intelligence' },
    { name: 'Compliance', icon: Shield, to: '/compliance' },
    { name: 'Settings', icon: Settings, to: '/settings' },
    { name: 'Cases', to: '/cases', icon: Briefcase },
    { name: 'Alerts', to: '/alerts', icon: Bell },
    { name: 'Analytics', to: '/analytics', icon: TrendingUp },
]

export function DashboardLayout() {
    const logout = useAuthStore((s) => s.logout)
    const navigate = useNavigate()

    useEffect(() => {
        // Connect to WebSocket on layout mount
        wsManager.connect()
        const unsubscribe = useAlertsStore.getState().subscribeToAlerts()
        
        return () => {
            wsManager.disconnect()
            unsubscribe()
        }
    }, [])

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <div className="flex h-screen overflow-hidden bg-[#020617] text-slate-200">
            {/* Sidebar */}
            <aside className="relative flex w-68 flex-col border-r border-slate-800/50 bg-[#070b14] shadow-[10px_0_30px_rgba(0,0,0,0.4)] z-50">
                {/* Holographic Logo Container */}
                <div className="flex h-20 items-center px-8 border-b border-slate-800/50 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-r from-brand-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="flex items-center gap-3 relative z-10">
                        <div className="p-2 bg-brand-500/10 rounded-lg border border-brand-500/20 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                            <ShieldCheck className="h-5 w-5 text-brand-500" />
                        </div>
                        <h1 className="text-xl font-black text-white tracking-tighter uppercase">
                            Cypher<span className="text-brand-500 italic">Motive</span>
                        </h1>
                    </div>
                </div>

                {/* Primary Navigation */}
                <div className="flex-1 px-4 py-8 space-y-8 overflow-y-auto">
                    <div>
                        <p className="px-4 text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] mb-4">Operations Center</p>
                        <nav className="space-y-1">
                            {navigation.map((item) => (
                                <NavLink
                                    key={item.name}
                                    to={item.to}
                                    className={({ isActive }) =>
                                        cn(
                                            "group relative flex items-center rounded-xl px-4 py-3 text-[11px] font-black uppercase tracking-widest transition-all duration-300",
                                            isActive
                                                ? "bg-brand-500/5 text-white border border-brand-500/20 shadow-[inset_0_0_20px_rgba(59,130,246,0.05)]"
                                                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/50 border border-transparent"
                                        )
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            {isActive && (
                                                <div className="absolute left-0 w-1 h-5 bg-brand-500 rounded-r-full shadow-[2px_0_10px_rgba(59,130,246,0.8)]" />
                                            )}
                                            <item.icon
                                                className={cn(
                                                    "mr-4 h-4 w-4 transition-colors",
                                                    isActive ? "text-brand-500" : "text-slate-600 group-hover:text-slate-400"
                                                )}
                                            />
                                            {item.name}
                                            {isActive && (
                                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                                            )}
                                        </>
                                    )}
                                </NavLink>
                            ))}
                        </nav>
                    </div>

                    {/* System Integrity (New Sidebar Section) */}
                    <div>
                        <p className="px-4 text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] mb-4">System Integrity</p>
                        <div className="space-y-3 px-4">
                            <SidebarStatusItem icon={<Cpu className="h-3 w-3" />} label="Node Engine" status="Online" color="emerald" />
                            <SidebarStatusItem icon={<Globe className="h-3 w-3" />} label="Ingestion" status="8.2k/s" color="blue" />
                        </div>
                    </div>
                </div>

                {/* Footer Controls */}
                <div className="border-t border-slate-800/80 p-4 bg-slate-950/30">
                    <div className="grid grid-cols-2 gap-2">
                        <NavLink
                            to="/settings"
                            className={({ isActive }) =>
                                cn(
                                    "flex flex-col items-center justify-center p-3 rounded-xl border transition-all text-[9px] font-black uppercase tracking-tighter gap-1.5",
                                    isActive
                                        ? "bg-slate-800 border-slate-700 text-white"
                                        : "bg-slate-900/30 border-slate-800/50 text-slate-500 hover:text-slate-300 hover:bg-slate-900"
                                )
                            }
                        >
                            <Settings className="h-4 w-4" />
                            Settings
                        </NavLink>
                        <button
                            onClick={handleLogout}
                            className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-800/50 bg-slate-900/30 text-slate-500 hover:bg-red-500/5 hover:border-red-500/20 hover:text-red-400 transition-all text-[9px] font-black uppercase tracking-tighter gap-1.5"
                        >
                            <LogOut className="h-4 w-4" />
                            Logout
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main content Area */}
            <main className="flex-1 flex flex-col overflow-hidden relative">
                {/* Background Atmosphere */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.05),transparent_40%)] pointer-events-none" />
                
                <DashboardHeader />
                
                <div className="flex-1 overflow-y-auto w-full custom-scrollbar relative z-10">
                    <div className="mx-auto max-w-[1600px] px-8 py-8">
                        <Outlet />
                    </div>
                </div>
            </main>
        </div>
    )
}

function SidebarStatusItem({ icon, label, status, color }: { icon: any, label: string, status: string, color: 'emerald' | 'blue' | 'red' }) {
    const colorMap = {
        emerald: 'text-emerald-500 bg-emerald-500/5 border-emerald-500/10',
        blue: 'text-blue-500 bg-blue-500/5 border-blue-500/10',
        red: 'text-red-500 bg-red-500/5 border-red-500/10'
    }

    return (
        <div className="flex items-center justify-between group">
            <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-md bg-slate-950 border border-slate-800 text-slate-500 group-hover:text-slate-400 transition-colors">
                    {icon}
                </div>
                <span className="text-[10px] font-bold text-slate-600 group-hover:text-slate-400 transition-colors">{label}</span>
            </div>
            <span className={cn("px-1.5 py-0.5 rounded text-[8px] font-black uppercase border", colorMap[color])}>
                {status}
            </span>
        </div>
    )
}
