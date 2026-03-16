import { Settings, Save, KeyRound, Database } from 'lucide-react'

export function SettingsPage() {
    return (
        <div className="space-y-6 max-w-3xl">
            <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Settings className="h-6 w-6 text-brand-500" /> System Settings
                </h1>
                <p className="text-sm text-slate-400">Configure global platform behavior and integrations.</p>
            </div>

            <div className="space-y-6">
                <div className="card">
                    <h3 className="text-lg font-medium text-white flex items-center gap-2 mb-4">
                        <KeyRound className="h-5 w-5 text-slate-400" /> API Keys & Integrations
                    </h3>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm text-slate-300">Etherscan API Key</label>
                            <input type="password" value="********" readOnly className="input-field mt-1" />
                        </div>
                        <div>
                            <label className="text-sm text-slate-300">ChainAbuse API Key</label>
                            <input type="password" value="********" readOnly className="input-field mt-1" />
                        </div>
                        <p className="text-xs text-slate-500 mt-2">API keys must be configured via environment variables (.env) for security.</p>
                    </div>
                </div>

                <div className="card">
                    <h3 className="text-lg font-medium text-white flex items-center gap-2 mb-4">
                        <Database className="h-5 w-5 text-slate-400" /> Risk Engine Configuration
                    </h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-slate-200 block font-medium">Auto-Flag Watchlist Threshold</span>
                                <span className="text-xs text-slate-400">Automatically create alerts if score exceeds value</span>
                            </div>
                            <input type="number" defaultValue={70} className="input-field w-24 text-center" />
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-slate-200 block font-medium">Darknet/Mixer Weight</span>
                                <span className="text-xs text-slate-400">Risk multiplier for exposure to mixers/darknet markets</span>
                            </div>
                            <select className="input-field w-32">
                                <option>Normal</option>
                                <option>High</option>
                                <option>Aggressive</option>
                            </select>
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end">
                        <button className="btn-primary flex items-center gap-2">
                            <Save className="h-4 w-4" /> Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
