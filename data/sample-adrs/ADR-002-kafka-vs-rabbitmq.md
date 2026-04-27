# ADR-002: Message Queue Selection - Kafka vs RabbitMQ

**Date:** 2023-03-20  
**Status:** Accepted  
**Decision:** Kafka for real-time analytics, RabbitMQ for transactional workloads

## Context

Building data pipeline for real-time e-commerce analytics. Need to process 100K events/second with low latency. Evaluated Kafka and RabbitMQ.

## Comparison

| Aspect | Kafka | RabbitMQ |
|--------|-------|----------|
| **Throughput** | 1M+ msgs/sec | 50K msgs/sec |
| **Latency** | 10-50ms | 5-10ms |
| **Persistence** | Disk-based log | Memory/Disk |
| **Replay** | Full history | No replay |
| **Complexity** | High | Medium |
| **Cost** | High infrastructure | Moderate |

## Decision

- **Kafka**: Real-time analytics, event streaming, data pipelines
- **RabbitMQ**: Transactional messaging, task queues, microservice communication

## Lessons Learned

### Kafka Pitfalls
1. **Initial Kinesis Trial** (Month 1-2):
   - Tried AWS Kinesis first, hit 4x cost overruns
   - Migration to self-managed Kafka took 2 weeks
   - Savings: $40K/month

2. **Consumer Group Management**:
   - Incorrect consumer lag monitoring caused silent failures
   - Implemented comprehensive monitoring in Month 3

3. **Partition Strategy**:
   - Initial: Single partition (bottleneck!)
   - Optimal: 24 partitions for 4-node cluster
   - Achieved 500ms to 50ms latency reduction

### RabbitMQ Successes
- Transactional microservice communication: 99.99% reliability
- Dead-letter queue handling prevented message loss
- Low operational overhead

## Metrics (6-Month Performance)

| Metric | Kafka | RabbitMQ |
|--------|-------|----------|
| **Availability** | 99.95% | 99.99% |
| **Latency (p99)** | 50ms | 8ms |
| **Throughput** | 250K msgs/sec | 12K msgs/sec |
| **Cost** | $15K/month | $3K/month |

## Recommendations for Similar Projects

1. **Event Streaming**: Always use Kafka
2. **Task Processing**: RabbitMQ or AWS SQS
3. **Hybrid**: Both systems - Kafka for streaming, RabbitMQ for transactional
4. **Monitoring**: Implement before production (learned hard way!)

## Related ADRs

- ADR-001: Microservices Architecture
- ADR-003: Observability and Monitoring
- ADR-006: Data Retention Policies
