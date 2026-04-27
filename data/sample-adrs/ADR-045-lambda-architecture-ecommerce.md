# ADR-045: Lambda Architecture for E-commerce Real-Time Analytics

**Date:** 2023-09-28
**Status:** Accepted
**Context:** E-commerce platform requires real-time and historical analytics with sub-second dashboard refresh

## Context

Project MERCURY needed a unified analytics platform supporting:
- Real-time clickstream processing (10 million events/day)
- Batch aggregations for reporting (hourly, daily, monthly)
- Sub-second product recommendation refresh
- Historical trend analysis over 5 years of data

Initial approach using scheduled batch jobs had 4-hour latency — unacceptable for dynamic pricing.

## Decision

Implement Lambda Architecture with distinct Speed and Batch layers:

**Speed Layer (Real-time):**
- Kafka (3-broker cluster) for clickstream ingestion
- Apache Flink for stateful stream processing
- Redis (cluster mode) for low-latency result serving (< 5ms reads)

**Batch Layer:**
- Apache Spark on EMR for nightly full recomputation
- Parquet on S3 as immutable master dataset
- Delta Lake for ACID transactions and time-travel

**Serving Layer:**
- Elasticsearch for faceted product search
- PostgreSQL (read replica) for dashboard queries
- GraphQL API aggregating Speed + Batch results

## Consequences

**Positive:**
- ✅ Dashboard refresh from 4 hours → 3 seconds
- ✅ Redis cache hit rate 94% for product recommendations
- ✅ Black Friday 2023: handled 8× normal load with zero downtime

**Negative:**
- ⚠️ Dual-layer complexity: bugs must be fixed in two codebases
- ⚠️ Initial Kinesis choice caused 3× scaling cost; migrated to Kafka in Month 3 (+2 weeks delay)
- ⚠️ Flink state management required dedicated ops expertise

## Lessons Learned

1. **Start with Kafka, not Kinesis**: Kafka's consumer groups gave us flexibility Kinesis lacked at scale
2. **Redis TTL discipline**: Without TTL enforcement, Redis memory grew 10× in 2 months
3. **Delta Lake saved us**: A bad Spark job corrupted the Silver layer; time-travel rolled back in 20 minutes
4. **Schema registry is non-negotiable**: Confluent Schema Registry prevented 4 production incidents

## Related ADRs

- ADR-046: Kafka vs. Kinesis Trade-off Analysis
- ADR-047: Flink State Backend Selection
- ADR-048: GraphQL Gateway Architecture
