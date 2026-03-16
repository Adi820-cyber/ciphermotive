import { Outlet } from 'react-router-dom'

export function AuthLayout() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4">
            <div className="w-full max-w-md">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold tracking-tight text-white">CypherMotive</h1>
                    <p className="mt-2 text-slate-400">Forensic Intelligence Platform</p>
                </div>
                <Outlet />
            </div>
        </div>
    )
}
