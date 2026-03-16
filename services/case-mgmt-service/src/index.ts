import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import pinoHttp from 'pino-http'
import pg from 'pg'
import crypto from 'crypto'

const { Pool } = pg
const app = express()
const PORT = process.env.PORT || 8004
const DATABASE_URL = process.env.DATABASE_URL || 'postgres://postgres:cyphermotive_dev@localhost:5432/postgres'

const pool = new Pool({
    connectionString: DATABASE_URL,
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
    res.json({ status: 'ok', service: 'case-mgmt-service', version: '0.1.0' })
})

app.get('/health/ready', async (_req, res) => {
    try {
        await pool.query('SELECT 1')
        res.json({ status: 'ok', service: 'case-mgmt-service' })
    } catch (err) {
        res.status(503).json({ status: 'error', reason: 'db_unavailable' })
    }
})

app.get('/health/live', (_req, res) => {
    res.json({ status: 'alive' })
})

// Case Management Endpoints

// List cases
app.get('/api/v1/cases', async (req, res) => {
    const status = req.query.status as string
    const limit = parseInt(req.query.limit as string) || 20
    const offset = parseInt(req.query.offset as string) || 0

    try {
        let query = `
            SELECT id, title, description, status, priority, 
                   created_by, created_at, updated_at,
                   (SELECT count(*) FROM case_addresses ca WHERE ca.case_id = c.id) AS address_count,
                   (SELECT count(*) FROM case_notes cn WHERE cn.case_id = c.id) AS note_count
            FROM cases c
        `
        const params: any[] = []
        if (status) {
            query += ` WHERE status = $1`
            params.push(status)
        }
        query += ` ORDER BY updated_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`
        params.push(limit, offset)

        const result = await pool.query(query, params)
        const countResult = await pool.query(`SELECT count(*) FROM cases ${status ? 'WHERE status = $1' : ''}`, status ? [status] : [])

        res.json({
            cases: result.rows,
            total: parseInt(countResult.rows[0].count)
        })
    } catch (err) {
        req.log.error(err)
        res.status(500).json({ error: 'Internal Server Error' })
    }
})

// Create case
app.post('/api/v1/cases', async (req, res) => {
    const { title, description, priority } = req.body
    const id = crypto.randomUUID()
    const now = new Date().toISOString()
    
    try {
        const result = await pool.query(
            `INSERT INTO cases (id, title, description, status, priority, created_by, created_at, updated_at)
             VALUES ($1, $2, $3, 'open', $4, 'system', $5, $6)
             RETURNING *`,
            [id, title || 'Untitled', description || '', priority || 'medium', now, now]
        )
        res.status(201).json(result.rows[0])
    } catch (err) {
        req.log.error(err)
        res.status(500).json({ error: 'Internal Server Error' })
    }
})

// Get single case
app.get('/api/v1/cases/:id', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM cases WHERE id = $1', [req.params.id])
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Case not found' })
        }
        res.json(result.rows[0])
    } catch (err) {
        req.log.error(err)
        res.status(500).json({ error: 'Internal Server Error' })
    }
})

// Update case
app.put('/api/v1/cases/:id', async (req, res) => {
    const { title, description, status, priority } = req.body
    const updates: string[] = []
    const params: any[] = []
    
    if (title !== undefined) { updates.push(`title = $${params.length + 1}`); params.push(title) }
    if (description !== undefined) { updates.push(`description = $${params.length + 1}`); params.push(description) }
    if (status !== undefined) { updates.push(`status = $${params.length + 1}`); params.push(status) }
    if (priority !== undefined) { updates.push(`priority = $${params.length + 1}`); params.push(priority) }

    if (updates.length === 0) {
        return res.status(400).json({ error: 'No fields to update' })
    }

    const now = new Date().toISOString()
    updates.push(`updated_at = $${params.length + 1}`)
    params.push(now)
    params.push(req.params.id)

    try {
        const result = await pool.query(
            `UPDATE cases SET ${updates.join(', ')} WHERE id = $${params.length} RETURNING *`,
            params
        )
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Case not found' })
        }
        res.json(result.rows[0])
    } catch (err) {
        req.log.error(err)
        res.status(500).json({ error: 'Internal Server Error' })
    }
})

// Add note
app.post('/api/v1/cases/:id/notes', async (req, res) => {
    const { content } = req.body
    const id = crypto.randomUUID()
    const now = new Date().toISOString()

    try {
        const result = await pool.query(
            `INSERT INTO case_notes (id, case_id, content, created_by, created_at)
             VALUES ($1, $2, $3, 'system', $4)
             RETURNING *`,
            [id, req.params.id, content, now]
        )
        res.status(201).json(result.rows[0])
    } catch (err) {
        req.log.error(err)
        res.status(500).json({ error: 'Internal Server Error' })
    }
})

// Get notes
app.get('/api/v1/cases/:id/notes', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM case_notes WHERE case_id = $1 ORDER BY created_at ASC',
            [req.params.id]
        )
        res.json(result.rows)
    } catch (err) {
        req.log.error(err)
        res.status(500).json({ error: 'Internal Server Error' })
    }
})

// Add address
app.post('/api/v1/cases/:id/addresses', async (req, res) => {
    const { address, blockchain } = req.body
    const id = crypto.randomUUID()
    const now = new Date().toISOString()

    try {
        await pool.query(
            `INSERT INTO case_addresses (id, case_id, address, blockchain, added_at)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT DO NOTHING`,
            [id, req.params.id, address, blockchain, now]
        )
        res.status(201).json({ case_id: req.params.id, address, blockchain })
    } catch (err) {
        req.log.error(err)
        res.status(500).json({ error: 'Internal Server Error' })
    }
})

app.listen(PORT, () => {
    console.log(`Case Management Service running on port ${PORT}`)
})
