import pg from 'pg'

const { Pool } = pg
let pool: any | null = null

export function initPostgres() {
    const connectionString =
        process.env.DATABASE_URL ||
        'postgresql://cyphermotive:cyphermotive_dev@localhost:5432/cyphermotive'

    pool = new Pool({
        connectionString,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
    })

    if (pool) {
        pool.on('error', (err: any) => {
            console.error('Unexpected error on idle client', err)
            process.exit(-1)
        })
    }
}

export function getDb(): any {
    if (!pool) throw new Error('Postgres pool not initialized')
    return pool
}

export async function closePostgres() {
    if (pool) {
        await pool.end()
        pool = null
    }
}
