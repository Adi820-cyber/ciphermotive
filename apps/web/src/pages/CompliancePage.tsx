import { ShieldAlert, Upload } from 'lucide-react'

export function CompliancePage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <ShieldAlert className="h-6 w-6 text-brand-500" /> Regulatory Compliance
                </h1>
                <p className="text-sm text-slate-400">Manage sanction lists and compliance reports (OFAC, FIU-IND).</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <div className="card">
                    <h3 className="text-lg font-medium text-white mb-4">Sanction Lists</h3>
                    <ul className="space-y-3">
                        <li className="flex justify-between items-center p-3 bg-slate-800 rounded-md">
                            <span className="text-slate-200">OFAC SDN List</span>
                            <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">Synced</span>
                        </li>
                        <li className="flex justify-between items-center p-3 bg-slate-800 rounded-md">
                            <span className="text-slate-200">FIU-IND Blocked Entities</span>
                            <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">Synced</span>
                        </li>
                        <li className="flex justify-between items-center p-3 bg-slate-800 rounded-md">
                            <span className="text-slate-200">Custom Internal Blacklist</span>
                            <button className="text-xs text-brand-400 hover:underline">Manage</button>
                        </li>
                    </ul>
                </div>

                <div className="card flex flex-col items-center justify-center p-8 text-center border-dashed border-2">
                    <Upload className="h-12 w-12 text-slate-600 mb-4" />
                    <h3 className="text-lg font-medium text-white">Import Custom List</h3>
                    <p className="text-sm text-slate-400 mt-2 mb-4">Upload a CSV containing explicit addresses for immediate flagging.</p>
                    <button className="btn-secondary">Select File</button>
                </div>
            </div>
        </div>
    )
}
