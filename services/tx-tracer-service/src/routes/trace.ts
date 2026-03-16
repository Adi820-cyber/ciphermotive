import { Router } from 'express'
import { z } from 'zod'
import { getDriver } from '../db/neo4j.js'
import { getRedis } from '../db/redis.js'
import { traceForward, traceBackward } from '../services/trace.service.js'

export const traceRouter = Router()

const TraceQuerySchema = z.object({
    blockchain: z.string().default('ethereum'),
    depth: z.coerce.number().min(1).max(10).default(5),
    min_value: z.coerce.number().min(0).default(0),
})

traceRouter.get('/forward/:blockchain/:address', async (req, res) => {
    try {
        const { blockchain, address } = req.params
        const { depth, min_value } = TraceQuerySchema.parse(req.query)

        const cacheKey = `txtracer:fwd:${blockchain}:${address}:${depth}:${min_value}`
        const redis = getRedis()
        const cached = await redis.get(cacheKey)

        if (cached) {
            return res.json({ ...JSON.parse(cached), cached: true })
        }

        const driver = getDriver()
        const result = await traceForward(driver, address, blockchain, depth, min_value)

        await redis.setEx(cacheKey, 300, JSON.stringify(result))
        res.json(result)
    } catch (err) {
        (req as any).log.error(err)
        res.status(500).json({ error: 'Trace failed', details: (err as Error).message })
    }
})

traceRouter.get('/backward/:blockchain/:address', async (req, res) => {
    try {
        const { blockchain, address } = req.params
        const { depth, min_value } = TraceQuerySchema.parse(req.query)

        const cacheKey = `txtracer:bwd:${blockchain}:${address}:${depth}:${min_value}`
        const redis = getRedis()
        const cached = await redis.get(cacheKey)

        if (cached) {
            return res.json({ ...JSON.parse(cached), cached: true })
        }

        const driver = getDriver()
        const result = await traceBackward(driver, address, blockchain, depth, min_value)

        await redis.setEx(cacheKey, 300, JSON.stringify(result))
        res.json(result)
    } catch (err) {
        (req as any).log.error(err)
        res.status(500).json({ error: 'Trace failed', details: (err as Error).message })
    }
})
