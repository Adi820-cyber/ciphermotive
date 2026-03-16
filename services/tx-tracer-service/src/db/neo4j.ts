import neo4j, { Driver } from 'neo4j-driver'

let driver: Driver | null = null

export function initNeo4j() {
    const uri = process.env.NEO4J_URI || 'bolt://localhost:7687'
    const user = process.env.NEO4J_USER || 'neo4j'
    const password = process.env.NEO4J_PASSWORD || 'cyphermotive_dev'

    driver = neo4j.driver(uri, neo4j.auth.basic(user, password), {
        maxConnectionPoolSize: 50,
    })
}

export function getDriver(): Driver {
    if (!driver) throw new Error('Neo4j driver not initialized')
    return driver
}

export async function closeNeo4j() {
    if (driver) {
        await driver.close()
        driver = null
    }
}
