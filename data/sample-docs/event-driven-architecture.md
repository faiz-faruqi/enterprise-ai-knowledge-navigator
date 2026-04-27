# Event-Driven Architecture — Enterprise Reference Guide

**Tags:** event-driven, kafka, messaging, microservices, asynchronous

## Overview

Event-Driven Architecture (EDA) is a design paradigm where services communicate by producing and consuming events rather than making direct synchronous calls. It is the preferred pattern for loosely coupled, highly scalable microservice systems.

## Core Concepts

### Events
An event is an immutable fact about something that happened. Events are named in the past tense (e.g., `OrderPlaced`, `PaymentProcessed`).

```json
{
  "eventId": "evt-7f3a9b",
  "type": "OrderPlaced",
  "timestamp": "2024-01-15T10:30:00Z",
  "payload": {
    "orderId": "ord-123",
    "customerId": "cust-456",
    "totalAmount": 249.99
  }
}
```

### Event Producers
Services that emit events. Should be unaware of consumers.

### Event Consumers
Services that subscribe to and react to events. Multiple consumers can process the same event independently.

### Event Broker
Infrastructure (e.g., Apache Kafka, AWS EventBridge) that decouples producers and consumers.

## Architecture Patterns

### 1. Event Notification
Producers notify consumers that something happened. Consumers fetch additional state if needed.

**Use when:** Loose coupling is the primary concern; consumers need different data.

### 2. Event-Carried State Transfer
Events carry the full state, eliminating the need for consumers to call back.

**Use when:** Reducing inter-service coupling; enabling offline/async consumers.

### 3. Event Sourcing
State is derived by replaying all events. No mutable database records.

**Use when:** Complete audit trail is required; temporal queries needed.

## Technology Recommendations

| Use Case | Recommended Technology | Rationale |
|----------|------------------------|-----------|
| High-throughput streaming | Apache Kafka | Log-based, replay, 1M+ msg/s |
| Cloud-native routing | AWS EventBridge | Fully managed, schema registry |
| Low-latency task queues | RabbitMQ / SQS | Push-based, simpler operations |
| Serverless events | AWS SNS + SQS | Fan-out to multiple consumers |

## Enterprise Standards

### Schema Management
- All events must be registered in the Confluent Schema Registry
- Use Avro or Protobuf for schema evolution support
- Breaking changes require a new event type, not schema modification

### Naming Conventions
- Topic names: `{domain}.{entity}.{event-type}` (e.g., `commerce.order.placed`)
- Consumer group IDs: `{service-name}.{topic-name}`

### Reliability
- Producers must use idempotent writes (`enable.idempotence=true` in Kafka)
- Consumers must handle duplicate events (at-least-once delivery)
- Dead-letter queues required for all consumer groups

## Security

- mTLS between producers/consumers and the broker
- Topic-level ACLs: least-privilege access per service
- Sensitive fields (PII, PAN) must be encrypted before writing to events

## Monitoring

Critical metrics to track:
- **Consumer lag**: > 10,000 messages indicates a processing bottleneck
- **Producer error rate**: > 0.1% requires immediate investigation
- **End-to-end latency**: Measure from event emission to consumer acknowledgement

## Common Pitfalls

1. **Saga rollbacks**: Define compensating events before going to production
2. **Event versioning neglect**: Schema changes without versioning break consumers silently
3. **Missing idempotency**: Duplicate processing causes data corruption
4. **Unbounded consumer lag**: Causes invisible system degradation

## Reference Implementations

- Project MERCURY: Kafka + Flink real-time e-commerce pipeline (ADR-045)
- Project ATLAS: EventBridge + Lambda serverless order processing
- Project SIGMA: RabbitMQ task processing with dead-letter handling
