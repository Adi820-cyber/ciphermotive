import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { getDb } from '../db/postgres.js'
import { getRedis } from '../db/redis.js'
import { generateAccessToken, generateRefreshToken } from '../services/jwt.service.js'

export const authRouter = Router()

const RegisterSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
    full_name: z.string().min(2),
    role: z.string().default('investigator'),
})

const LoginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
})

const RefreshSchema = z.object({
    refresh_token: z.string(),
})

authRouter.post('/register', async (req, res) => {
    try {
        const data = RegisterSchema.parse(req.body)
        const db = getDb()

        const existing = await db.query('SELECT id FROM users WHERE email = $1', [data.email])
        if (existing.rowCount && existing.rowCount > 0) {
            return res.status(409).json({ error: 'Email already registered' })
        }

        const userId = crypto.randomUUID()
        const passwordHash = await bcrypt.hash(data.password, 12)
        const now = new Date().toISOString()

        await db.query(`
      INSERT INTO users (id, email, password_hash, full_name, role, created_at)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [userId, data.email, passwordHash, data.full_name, data.role, now])

        (req as any).log.info({ userId }, 'User registered')
        res.status(201).json({
            id: userId,
            email: data.email,
            full_name: data.full_name,
            role: data.role,
            created_at: now,
        })
    } catch (err: any) {
        (req as any).log.error(err)
        if (err instanceof z.ZodError) return res.status(400).json(err.errors)
        res.status(500).json({ error: 'Registration failed' })
    }
})

authRouter.post('/login', async (req, res) => {
    try {
        const { email, password } = LoginSchema.parse(req.body)
        const db = getDb()

        const result = await db.query(
            'SELECT id, password_hash, role FROM users WHERE email = $1',
            [email]
        )

        if (!result.rowCount || result.rowCount === 0) {
            return res.status(401).json({ error: 'Invalid credentials' })
        }

        const user = result.rows[0]
        const valid = await bcrypt.compare(password, user.password_hash)
        if (!valid) {
            return res.status(401).json({ error: 'Invalid credentials' })
        }

        const accessToken = generateAccessToken(user.id, user.role)
        const refreshToken = generateRefreshToken()

        const redis = getRedis()
        const ttlDays = parseInt(process.env.JWT_REFRESH_TOKEN_EXPIRE_DAYS || '30')
        await redis.setEx(`refresh:${refreshToken}`, ttlDays * 86400, user.id)

        (req as any).log.info({ userId: user.id }, 'User logged in')
        res.json({
            access_token: accessToken,
            refresh_token: refreshToken,
            expires_in: parseInt(process.env.JWT_ACCESS_TOKEN_EXPIRE_HOURS || '8') * 3600,
        })
    } catch (err: any) {
        (req as any).log.error(err)
        if (err instanceof z.ZodError) return res.status(400).json(err.errors)
        res.status(500).json({ error: 'Login failed' })
    }
})

authRouter.post('/refresh', async (req, res) => {
    try {
        const { refresh_token } = RefreshSchema.parse(req.body)
        const redis = getRedis()

        const userId = await redis.get(`refresh:${refresh_token}`)
        if (!userId) {
            return res.status(401).json({ error: 'Invalid or expired refresh token' })
        }

        const db = getDb()
        const result = await db.query('SELECT id, role FROM users WHERE id = $1', [userId])
        if (!result.rowCount || result.rowCount === 0) {
            return res.status(401).json({ error: 'User not found' })
        }

        const user = result.rows[0]
        const accessToken = generateAccessToken(user.id, user.role)

        res.json({
            access_token: accessToken,
            refresh_token,
            expires_in: parseInt(process.env.JWT_ACCESS_TOKEN_EXPIRE_HOURS || '8') * 3600,
        })
    } catch (err: any) {
        (req as any).log.error(err)
        if (err instanceof z.ZodError) return res.status(400).json(err.errors)
        res.status(500).json({ error: 'Refresh failed' })
    }
})

authRouter.post('/logout', async (req, res) => {
    try {
        const { refresh_token } = RefreshSchema.parse(req.body)
        const redis = getRedis()
        await redis.del(`refresh:${refresh_token}`)
        res.status(204).send()
    } catch (err: any) {
        (req as any).log.error(err)
        res.status(500).json({ error: 'Logout failed' })
    }
})
