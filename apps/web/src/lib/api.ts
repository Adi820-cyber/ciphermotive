/**
 * Enhanced API Client for CypherMotive Frontend
 */

import axios from 'axios'
import axiosRetry from 'axios-retry'
import { toast } from 'react-hot-toast'
import { v4 as uuidv4 } from 'uuid'
import { useAuthStore } from '../stores/authStore'



// ── Response Caching ─────────────────────────────────────────────

class ResponseCache {
    private cache = new Map<string, { data: any; timestamp: number }>()
    private ttl = 5 * 60 * 1000 // 5 minutes

    get(key: string) {
        const item = this.cache.get(key)
        if (!item) return null
        if (Date.now() - item.timestamp > this.ttl) {
            this.cache.delete(key)
            return null
        }
        return item.data
    }

    set(key: string, data: any) {
        this.cache.set(key, { data, timestamp: Date.now() })
    }

    invalidate(pattern: string) {
        for (const key of this.cache.keys()) {
            if (key.includes(pattern)) {
                this.cache.delete(key)
            }
        }
    }

    clear() {
        this.cache.clear()
    }
}
export const responseCache = new ResponseCache()

// ── API Client Instance ──────────────────────────────────────────

// ── Rate Limiting ──────────────────────────────────────────────

class RateLimiter {
    private requests: number[] = []
    private limit = 100 // 100 requests
    private window = 60000 // per 1 minute

    isLimited(): boolean {
        const now = Date.now()
        this.requests = this.requests.filter(t => now - t < this.window)
        if (this.requests.length >= this.limit) return true
        this.requests.push(now)
        return false
    }
}
const rateLimiter = new RateLimiter()

// ── CSRF Protection ─────────────────────────────────────────────

function getCsrfToken(): string | null {
    if (typeof document === 'undefined') return null
    return (
        document.cookie
            .split('; ')
            .find(row => row.startsWith('csrftoken='))
            ?.split('=')[1] || null
    )
}

// ── API Client Instance ──────────────────────────────────────────

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true, // Required for CSRF cookies
})

// Configure retry logic
axiosRetry(api, {
    retries: 3,
    retryDelay: axiosRetry.exponentialDelay,
    retryCondition: (error) => {
        return (
            axiosRetry.isNetworkOrIdempotentRequestError(error) ||
            (error.response?.status ?? 0) >= 500
        )
    },
    onRetry: (retryCount, error, requestConfig) => {
        if (import.meta.env.DEV) {
            console.log(
                `[API] Retry attempt ${retryCount} for ${requestConfig.method?.toUpperCase()} ${requestConfig.url}`,
                { reason: error.message, status: error.response?.status }
            )
        }
    },
})

// Request Interceptor
api.interceptors.request.use(
    (config) => {
        // Rate Limiting
        if (rateLimiter.isLimited()) {
            toast.error('Rate limit exceeded. Please wait a moment.')
            return Promise.reject(new Error('Rate limit exceeded'))
        }

        // Add Auth Token
        const token = useAuthStore.getState().accessToken
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        // Add CSRF Token for state-changing requests
        const csrfToken = getCsrfToken()
        if (csrfToken && ['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase() || '')) {
            config.headers['X-CSRF-Token'] = csrfToken
        }

        // Add Request ID
        config.headers['X-Request-ID'] = uuidv4()

        if (import.meta.env.DEV) {
            console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`, {
                params: config.params,
                data: config.data,
            })
        }

        return config
    },
    (error) => Promise.reject(error)
)

// Response Interceptor
api.interceptors.response.use(
    (response) => {
        if (import.meta.env.DEV) {
            console.log(`[API] Response ${response.config.url}`, {
                status: response.status,
                data: response.data,
            })
        }
        return response
    },
    async (error) => {
        const original = error.config

        // 401 Token Refresh
        if (error.response?.status === 401 && !original._retry) {
            original._retry = true
            try {
                const refreshToken = useAuthStore.getState().refreshToken
                if (!refreshToken) throw new Error('No refresh token')

                const { data } = await axios.post(`${api.defaults.baseURL}/auth/refresh`, {
                    refresh_token: refreshToken,
                })

                useAuthStore.getState().setTokens(data.access_token, data.refresh_token)
                original.headers.Authorization = `Bearer ${data.access_token}`
                return api(original)
            } catch (refreshError) {
                useAuthStore.getState().logout()
                window.location.href = '/login'
                toast.error('Session expired. Please login again.')
                return Promise.reject(refreshError)
            }
        }

        // Error Toasts
        const status = error.response?.status
        if (status === 403) toast.error('Access denied.')
        else if (status === 404) toast.error('Resource not found.')
        else if (status === 500) toast.error('Server error. Please try again later.')
        else if (error.code === 'ECONNABORTED') toast.error('Request timed out.')
        else if (!error.response) toast.error('Network error. Check your connection.')

        if (import.meta.env.DEV) {
            console.error('[API] Error:', {
                url: error.config?.url,
                status,
                message: error.message,
            })
        }

        return Promise.reject(error)
    }
)

// ── API Services ───────────────────────────────────────────────

export const authApi = {
    login: (email: string, password: string) =>
        api.post('/auth/login', { email, password }),
    logout: () => api.post('/auth/logout'),
}

export const addressApi = {
    get: (blockchain: string, address: string) =>
        api.get(`/addresses/${blockchain}/${address}`),
    search: (query: string) =>
        api.get('/addresses/search', { params: { q: query } }),
}

export const casesApi = {
    list: (params?: any) => api.get('/cases', { params }),
    get: (id: string) => api.get(`/cases/${id}`),
    create: (data: any) => api.post('/cases', data),
    update: (id: string, data: any) => api.put(`/cases/${id}`, data),
    delete: (id: string) => api.delete(`/cases/${id}`),
}

export const alertsApi = {
    list: (params?: any) => api.get('/alerts', { params }),
    acknowledge: (id: string) => api.post(`/alerts/${id}/acknowledge`),
}

export const analyticsApi = {
    getDashboard: () => api.get('/analytics/dashboard'),
    getRiskDistribution: () => api.get('/analytics/risk-distribution'),
    getAlertTrends: () => api.get('/analytics/alert-trends'),
    getCaseMetrics: () => api.get('/analytics/case-metrics'),
    getBlockchainActivity: () => api.get('/analytics/blockchain-activity'),
    getTopAddresses: () => api.get('/analytics/top-addresses'),
    getComplianceMetrics: () => api.get('/analytics/compliance-metrics'),
}

export const attributionApi = {
    getEntities: (params?: any) => api.get('/attribution/entities', { params }),
    getEntity: (id: string) => api.get(`/attribution/entities/${id}`),
    getClusters: (params?: any) => api.get('/attribution/clusters', { params }),
    getCluster: (id: string) => api.get(`/attribution/clusters/${id}`),
}
