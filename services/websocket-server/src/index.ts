import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import Redis from 'ioredis'
import pinoHttp from 'pino-http'

const app = express()
const PORT = process.env.PORT || 8009
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379'
const server = createServer(app)

const io = new Server(server, {
    cors: {
        origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:5173'],
        methods: ['GET', 'POST'],
    },
})

// Redis Pub/Sub
const sub = new Redis(REDIS_URL)

app.use(pinoHttp({
    level: process.env.LOG_LEVEL || 'info',
    autoLogging: false,
}))

// Health
app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        service: 'websocket-server',
        version: '0.1.0',
        connections: io.engine.clientsCount,
    })
})

app.get('/health/ready', async (_req, res) => {
    try {
        await sub.ping()
        res.json({ status: 'ok', service: 'websocket-server' })
    } catch (err) {
        res.status(503).json({ status: 'error', reason: 'redis_unavailable' })
    }
})

app.get('/health/live', (_req, res) => {
    res.json({ status: 'alive' })
})

// Socket.IO namespaces
const alertsNamespace = io.of('/alerts')
const tracingNamespace = io.of('/tracing')

alertsNamespace.on('connection', (socket) => {
    console.log(`Alert client connected: ${socket.id}`)
    socket.on('subscribe', (data: { addresses: string[] }) => {
        data.addresses.forEach((addr) => socket.join(`addr:${addr}`))
        console.log(`Client ${socket.id} subscribed to ${data.addresses.length} addresses`)
    })
    socket.on('disconnect', () => {
        console.log(`Alert client disconnected: ${socket.id}`)
    })
})

tracingNamespace.on('connection', (socket) => {
    console.log(`Tracing client connected: ${socket.id}`)
    socket.on('disconnect', () => {
        console.log(`Tracing client disconnected: ${socket.id}`)
    })
})

// Redis Subscription logic
sub.subscribe('alerts', 'tracing', (err) => {
    if (err) {
        console.error('Failed to subscribe: %s', err.message)
    } else {
        console.log('Subscribed to alerts and tracing channels')
    }
})

sub.on('message', (channel, message) => {
    try {
        const data = JSON.parse(message)
        if (channel === 'alerts') {
            // Priority broadcast: to specific address rooms OR global feed
            if (data.address) {
                alertsNamespace.to(`addr:${data.address}`).emit('alert', data)
            }
            alertsNamespace.emit('alert_new', data) // Global feed broadcast
        } else if (channel === 'tracing') {
            tracingNamespace.emit('trace_update', data)
        }
    } catch (err) {
        console.error('Failed to parse Redis message', err)
    }
})

io.on('connection', (socket) => {
    console.log(`Global client connected: ${socket.id}`)
    socket.on('disconnect', () => {
        console.log(`Global client disconnected: ${socket.id}`)
    })
})

server.listen(PORT, () => {
    console.log(`WebSocket Server running on port ${PORT}`)
})
