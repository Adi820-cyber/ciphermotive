import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { DashboardLayout } from './layouts/DashboardLayout'
import { AuthLayout } from './layouts/AuthLayout'
import { LoginPage } from './pages/auth/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { AddressSearchPage } from './pages/AddressSearchPage'
import { AddressDetailPage } from './pages/AddressDetailPage'
import { TracingPage } from './pages/TracingPage'
import { CasesPage } from './pages/CasesPage'
import { AlertsPage } from './pages/AlertsPage'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { Suspense, lazy } from 'react'
import { useAuthStore } from './stores/authStore'

// Lazy loaded forensic and compliance modules
const AttributionPage = lazy(() => import('./pages/AttributionPage').then(m => ({ default: m.AttributionPage })))
const DeepTrackingPage = lazy(() => import('./pages/DeepTrackingPage').then(m => ({ default: m.DeepTrackingPage })))
const OSINTPage = lazy(() => import('./pages/OSINTPage').then(m => ({ default: m.OSINTPage })))
const ComplianceDashboard = lazy(() => import('./pages/ComplianceDashboard').then(m => ({ default: m.ComplianceDashboard })))
const SARManagementPage = lazy(() => import('./pages/SARManagementPage').then(m => ({ default: m.SARManagementPage })))
const TravelRulePage = lazy(() => import('./pages/TravelRulePage').then(m => ({ default: m.TravelRulePage })))
const VASPDirectoryPage = lazy(() => import('./pages/VASPDirectoryPage').then(m => ({ default: m.VASPDirectoryPage })))
const SettingsPage = lazy(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })))

function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
    if (!isAuthenticated) return <Navigate to="/login" replace />
    return <>{children}</>
}

export default function App() {
    return (
        <BrowserRouter>
            <Toaster position="top-right" toastOptions={{
                duration: 4000,
                style: {
                    background: '#0f172a',
                    color: '#fff',
                    border: '1px solid #1e293b'
                }
            }} />
            <Routes>
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<LoginPage />} />
                </Route>

                <Route
                    element={
                        <ProtectedRoute>
                            <DashboardLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route element={
                        <Suspense fallback={
                            <div className="flex items-center justify-center min-h-[400px]">
                                <div className="h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                            </div>
                        }>
                            <Outlet />
                        </Suspense>
                    }>
                        <Route path="/" element={<DashboardPage />} />
                        <Route path="/search" element={<AddressSearchPage />} />
                        <Route path="/address/:blockchain/:address" element={<AddressDetailPage />} />
                        <Route path="/tracing" element={<TracingPage />} />
                        <Route path="/cases" element={<CasesPage />} />
                        <Route path="/alerts" element={<AlertsPage />} />
                        <Route path="/analytics" element={<AnalyticsPage />} />
                        <Route path="/attribution" element={<AttributionPage />} />
                        <Route path="/deep-tracking" element={<DeepTrackingPage />} />
                        <Route path="/intelligence" element={<OSINTPage />} />
                        <Route path="/compliance" element={<ComplianceDashboard />} />
                        <Route path="/compliance/sars" element={<SARManagementPage />} />
                        <Route path="/compliance/vasps" element={<VASPDirectoryPage />} />
                        <Route path="/compliance/travel-rule" element={<TravelRulePage />} />
                        <Route path="/settings" element={<SettingsPage />} />
                    </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    )
}
