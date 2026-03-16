import { createClient } from 'redis';
let client = null;
export function initRedis() {
    const url = process.env.REDIS_URL || 'redis://localhost:6379';
    client = createClient({ url });
    client.on('error', (err) => console.error('Redis Client Error', err));
    return client;
}
export function getRedis() {
    if (!client)
        throw new Error('Redis client not initialized');
    return client;
}
export async function closeRedis() {
    if (client) {
        await client.quit();
        client = null;
    }
}
