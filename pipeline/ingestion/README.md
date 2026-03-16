# CypherMotive Data Pipeline — Ingestion Layer

This directory will contain the workers (Python/Go/Rust) responsible for connecting to blockchain nodes (Geth, Bitcoin Core) or indexers to stream raw block and transaction data into Kafka for real-time processing and the Data Lake for batch processing.

Component stubs planned for Phase 2:
- `btc-worker`: Bitcoin ingestion
- `eth-worker`: Ethereum ingestion
