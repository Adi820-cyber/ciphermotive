import { createClient, RedisClientType } from 'redis'

let client: RedisClientType | null = null

export function initRedis(): RedisClientType {
    const url = process.env.REDIS_URL || 'redis://localhost:6379/0'
    client = createClient({ url })

    client.on('error', (err) => console.error('Redis Error:', err))

    return client
}

export function getRedis(): RedisClientType {
    if (!client) throw new Error('Redis client not initialized')
    return client
}

export async function closeRedis() {
    if (client) {
        await client.quit()
        client = null
    }
}
