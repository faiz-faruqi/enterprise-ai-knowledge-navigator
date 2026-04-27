# CQRS — Command Query Responsibility Segregation

**Tags:** cqrs, event-sourcing, microservices, analytics, read, write, scalability

## Overview

CQRS separates the write model (Commands) from the read model (Queries), allowing each to be independently optimised, scaled, and evolved.

## When to Use

- **High read-to-write ratio** (> 10:1)
- Complex domain models where reads and writes have very different shapes
- Systems requiring multiple read projections of the same data
- Combined with Event Sourcing for full audit capabilities

## Do NOT Use When

- Simple CRUD applications (over-engineering)
- Strong consistency is required across all reads
- Team is unfamiliar with eventual consistency trade-offs

## Architecture

```
Commands (Write Side)                 Queries (Read Side)
─────────────────────                 ──────────────────
Client → Command Handler             Client → Query Handler
        → Domain Aggregate                   → Read Model (projected)
        → Event Store ──────────────────────> Projector → Read DB
```

## Implementation Guide

### Command Side
```typescript
// Command
interface PlaceOrderCommand {
  customerId: string;
  items: OrderItem[];
}

// Command Handler
class PlaceOrderHandler {
  async handle(cmd: PlaceOrderCommand) {
    const order = Order.create(cmd.customerId, cmd.items);
    const events = order.uncommittedEvents;
    await this.eventStore.append(order.id, events);
    await this.eventBus.publish(events);
  }
}
```

### Query Side (Read Model)
```typescript
// Separate read model — optimised for query patterns
interface OrderSummaryView {
  orderId: string;
  customerName: string;  // denormalised from Customer aggregate
  totalAmount: number;
  status: string;
  itemCount: number;
}

// Projector rebuilds read model from events
class OrderProjector {
  on(event: OrderPlaced) {
    this.readDb.upsert('order_summaries', { orderId: event.orderId, ... });
  }
}
```

## Technology Choices

| Component | Technology Options |
|-----------|-------------------|
| Event Store | EventStoreDB, PostgreSQL (with events table), Kafka |
| Read DB | PostgreSQL (reporting), Elasticsearch (search), Redis (cache) |
| Event Bus | Kafka, RabbitMQ, AWS EventBridge |
| Framework | Axon (Java), NestJS CQRS module (Node.js), MediatR (.NET) |

## Consistency Model

CQRS uses **eventual consistency** between command and read sides.

- Read models lag behind commands by milliseconds to seconds
- UI patterns: optimistic updates, polling, WebSocket push
- Never read from the write database for queries — defeats the purpose

## Enterprise Usage

- **Project ALPHA**: CQRS for inventory management (10M+ SKUs, < 50ms query p99)
- **Project GAMMA**: Event sourcing + CQRS for financial ledger (immutable audit trail, 99.999% accuracy)
- **Project SIGMA**: CQRS for e-commerce order processing, 50K orders/day

## Pitfalls

1. **Synchronous reads after writes**: Use saga/process manager if UI needs immediate consistency
2. **Projection rebuilds**: Design projections to be idempotent and rebuildable from scratch
3. **Versioning events**: Use event upcasting — never mutate old events
4. **Read model drift**: Monitor projection lag; alert if > 5 seconds behind

## Related Patterns

- Event Sourcing (natural companion)
- Saga (distributed transaction coordination)
- Outbox Pattern (reliable event publishing)
