import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import pinoHttp from 'pino-http'
import Redis from 'ioredis'
import nodemailer from 'nodemailer'
import crypto from 'crypto'

const app = express()
const PORT = process.env.PORT || 8008
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379'

const redis = new Redis(REDIS_URL)

// SMTP Configuration
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'localhost',
    port: parseInt(process.env.SMTP_PORT || '1025'),
    secure: false,
    auth: {
        user: process.env.SMTP_USER || 'user',
        pass: process.env.SMTP_PASS || 'pass',
    },
})

app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(pinoHttp({
    level: process.env.LOG_LEVEL || 'info',
    autoLogging: false,
}))

// Health endpoints
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'notification-service', version: '0.1.0' })
})

app.get('/health/ready', async (_req, res) => {
    try {
        await redis.ping()
        res.json({ status: 'ok', service: 'notification-service' })
    } catch (err) {
        res.status(503).json({ status: 'error', reason: 'redis_unavailable' })
    }
})

app.get('/health/live', (_req, res) => {
    res.json({ status: 'alive' })
})

// Notification Endpoints

// List alerts
app.get('/api/v1/alerts', async (req: express.Request, res: express.Response) => {
    const severity = req.query.severity as string
    const limit = parseInt(req.query.limit as string) || 50

    try {
        const raw = await redis.lrange('alerts:feed', 0, limit - 1)
        const alerts = raw.map((item: string) => JSON.parse(item))
            .filter((a: any) => !severity || a.severity === severity)
        
        res.json({ alerts, total: alerts.length })
    } catch (err) {
        req.log.error(err)
        res.status(500).json({ error: 'Internal Server Error' })
    }
})

// Acknowledge alert
app.post('/api/v1/alerts/:id/acknowledge', async (req: express.Request, res: express.Response) => {
    try {
        await redis.sadd('alerts:acknowledged', req.params.id)
        res.status(204).send()
    } catch (err) {
        req.log.error(err)
        res.status(500).json({ error: 'Internal Server Error' })
    }
})

// Create alert (Internal)
app.post('/api/v1/alerts', async (req: express.Request, res: express.Response) => {
    const { type, severity, address, blockchain, message, tx_hash } = req.body
    const id = crypto.randomUUID()
    const now = new Date().toISOString()
    
    const alert = {
        id, type, severity, address, blockchain, message, tx_hash,
        acknowledged: false,
        created_at: now
    }

    try {
        await redis.lpush('alerts:feed', JSON.stringify(alert))
        await redis.ltrim('alerts:feed', 0, 999)
        res.status(201).json(alert)
    } catch (err) {
        req.log.error(err)
        res.status(500).json({ error: 'Internal Server Error' })
    }
})

// Send Email
app.post('/api/v1/notify/email', async (req: express.Request, res: express.Response) => {
    const { to, subject, body } = req.body

    try {
        const info = await transporter.sendMail({
            from: '"CypherMotive Alerts" <alerts@cyphermotive.io>',
            to,
            subject,
            text: body,
            html: `<b>${body}</b>`,
        })
        res.json({ status: 'sent', messageId: info.messageId })
    } catch (err) {
        req.log.error(err)
        res.status(500).json({ error: 'Failed to send email' })
    }
})

app.listen(PORT, () => {
    console.log(`Notification Service running on port ${PORT}`)
})
