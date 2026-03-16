import { io, Socket } from 'socket.io-client'

class WebSocketManager {
    private sockets: Map<string, Socket> = new Map()
    private baseUrl: string

    constructor() {
        this.baseUrl = import.meta.env.VITE_WS_URL || 'http://localhost:8000'
    }

    getSocket(namespace: string = '/'): Socket {
        const key = namespace === '/' ? '' : namespace
        if (!this.sockets.has(key)) {
            const socket = io(`${this.baseUrl}${key}`, {
                autoConnect: true,
                reconnection: true,
                reconnectionAttempts: 5,
                reconnectionDelay: 1000,
            })

            socket.on('connect', () => {
                if (import.meta.env.DEV) console.log(`[WS] Connected to ${namespace}`)
            })

            socket.on('disconnect', () => {
                if (import.meta.env.DEV) console.log(`[WS] Disconnected from ${namespace}`)
            })

            socket.on('error', (err: any) => {
                console.error(`[WS] Error in ${namespace}:`, err)
            })

            this.sockets.set(key, socket)
        }
        return this.sockets.get(key)!
    }

    on(namespace: string, event: string, handler: (data: any) => void): void;
    on(event: string, handler: (data: any) => void): void;
    on(nsOrEv: string, evOrH: any, h?: any) {
        if (h) {
            this.getSocket(nsOrEv).on(evOrH, h)
        } else {
            // Default to root namespace for global-like events
            this.getSocket('/').on(nsOrEv, evOrH)
        }
    }

    off(namespace: string, event: string, handler: (data: any) => void): void;
    off(event: string, handler: (data: any) => void): void;
    off(nsOrEv: string, evOrH: any, h?: any) {
        if (h) {
            this.getSocket(nsOrEv).off(evOrH, h)
        } else {
            this.getSocket('/').off(nsOrEv, evOrH)
        }
    }

    emit(namespace: string, event: string, data: any): void;
    emit(event: string, data: any): void;
    emit(nsOrEv: string, evOrD: any, d?: any) {
        if (d !== undefined) {
            this.getSocket(nsOrEv).emit(evOrD, d)
        } else {
            this.getSocket('/').emit(nsOrEv, evOrD)
        }
    }

    connect() {
        this.getSocket()
    }

    disconnect() {
        this.disconnectAll()
    }

    disconnectAll() {
        this.sockets.forEach(socket => socket.disconnect())
        this.sockets.clear()
    }
}

export const wsManager = new WebSocketManager()
export const useAlertsSocket = () => wsManager.getSocket('/alerts')
export const useTracingSocket = () => wsManager.getSocket('/tracing')
