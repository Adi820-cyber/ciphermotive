# CypherMotive Data Pipeline — Spark Layer

This directory will contain PySpark jobs for batch and streaming data processing.
Jobs run on the Kubernetes Spark operator and read from Kafka/MinIO to populate the Neo4j Graph DB and TimescaleDB analytics tables.

Jobs planned for Phase 2:
- `graph-builder`: Parses transactions into `(Address)-[SENT]->(Transaction)` relationships.
- `address-clusterer`: Entity clustering heuristics (e.g., multi-input heuristics for BTC).
