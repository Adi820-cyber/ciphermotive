import { createClient } from 'redis'

let client: any = null

export function initRedis() {
    const url = process.env.REDIS_URL || 'redis://localhost:6379'
    client = createClient({ url })
    
    client.on('error', (err: any) => console.error('Redis Client Error', err))
    
    return client
}

export function getRedis(): any {
    if (!client) throw new Error('Redis client not initialized')
    return client
}

export async function closeRedis() {
    if (client) {
        await client.quit()
        client = null
    }
}
