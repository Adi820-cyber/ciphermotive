async function executeGraphQuery(session, query, params) {
    const result = await session.run(query, params);
    const nodesMap = new Map();
    const edgesMap = new Map();
    if (result.records.length > 0) {
        const allNodes = result.records[0].get('all_nodes') || [];
        const allRels = result.records[0].get('all_rels') || [];
        allNodes.forEach((n) => {
            const props = n.properties;
            const addr = props.address || n.identity.toString();
            nodesMap.set(addr, {
                id: addr,
                label: addr.length > 16 ? addr.substring(0, 12) + '...' : addr,
                blockchain: props.blockchain || 'unknown',
                risk_score: props.risk_score || null,
                risk_level: getRiskLevel(props.risk_score),
                entity_name: props.entity_name || null,
                is_mixer: props.is_mixer || false,
                is_exchange: props.is_exchange || false,
                balance: props.balance || 0,
            });
        });
        allRels.forEach((r) => {
            const props = r.properties;
            const txHash = props.tx_hash || Math.random().toString(36);
            edgesMap.set(txHash, {
                id: txHash,
                source: props.source,
                target: props.target,
                tx_hash: props.tx_hash,
                value: props.value || 0,
                value_usd: props.value_usd || null,
                timestamp: props.block_time || null,
            });
        });
    }
    const nodes = Array.from(nodesMap.values());
    const edges = Array.from(edgesMap.values());
    return {
        nodes,
        edges,
        metadata: {
            node_count: nodes.length,
            edge_count: edges.length,
            truncated: false,
        },
    };
}
function getRiskLevel(score) {
    if (score === undefined || score === null)
        return null;
    if (score >= 80)
        return 'critical';
    if (score >= 60)
        return 'high';
    if (score >= 40)
        return 'medium';
    return 'low';
}
export async function traceForward(driver, address, blockchain, depth, minValue) {
    const session = driver.session({ database: process.env.NEO4J_DATABASE || 'neo4j' });
    try {
        const cypher = `
      MATCH path = (start:Address {address: $address, blockchain: $blockchain})
                   -[:SENT*1..${depth}]->(:Address)
      WHERE all(r IN relationships(path) WHERE (r.value_usd >= $minValue OR r.value_usd IS NULL))
      WITH nodes(path) AS ns, relationships(path) AS rs
      UNWIND ns AS n
      WITH collect(DISTINCT n) AS all_nodes, rs
      UNWIND rs AS r
      WITH all_nodes, collect(DISTINCT r) AS all_rels
      RETURN all_nodes, all_rels
    `;
        return await executeGraphQuery(session, cypher, { address, blockchain, minValue });
    }
    finally {
        await session.close();
    }
}
export async function traceBackward(driver, address, blockchain, depth, minValue) {
    const session = driver.session({ database: process.env.NEO4J_DATABASE || 'neo4j' });
    try {
        const cypher = `
      MATCH path = (:Address)-[:SENT*1..${depth}]->(end:Address {address: $address, blockchain: $blockchain})
      WHERE all(r IN relationships(path) WHERE (r.value_usd >= $minValue OR r.value_usd IS NULL))
      WITH nodes(path) AS ns, relationships(path) AS rs
      UNWIND ns AS n
      WITH collect(DISTINCT n) AS all_nodes, rs
      UNWIND rs AS r
      WITH all_nodes, collect(DISTINCT r) AS all_rels
      RETURN all_nodes, all_rels
    `;
        return await executeGraphQuery(session, cypher, { address, blockchain, minValue });
    }
    finally {
        await session.close();
    }
}
