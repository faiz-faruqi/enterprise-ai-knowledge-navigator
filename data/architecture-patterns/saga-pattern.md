# Saga Pattern — Distributed Transaction Management

**Tags:** saga, distributed transactions, microservices, compensation, choreography, orchestration

## Overview

The Saga pattern manages long-lived transactions across multiple microservices by breaking them into a sequence of local transactions, each publishing events that trigger the next step. On failure, compensating transactions undo completed steps.

## When to Use

- Distributed transactions spanning multiple services/databases
- Long-running business processes (order fulfilment, loan approval)
- Systems that cannot use two-phase commit (2PC)
- Microservices with independent data stores

## Saga Types

### Choreography (Event-Driven)
Each service reacts to events and publishes new events. No central coordinator.

```
Order Service    Payment Service   Inventory Service   Shipping Service
     │                 │                  │                   │
  OrderCreated ──────>│                  │                   │
     │           PaymentProcessed ──────>│                   │
     │                 │           InventoryReserved ────────>│
     │                 │                  │             ShipmentCreated
```

**Pros:** Loose coupling, no single point of failure
**Cons:** Hard to track saga state; circular dependencies risk

### Orchestration (Command-Driven)
A central Saga Orchestrator directs each service via commands and handles failures.

```
                  Saga Orchestrator
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
   PaymentService  InventoryService  ShippingService
```

**Pros:** Clear process visibility; easier debugging
**Cons:** Orchestrator can become a bottleneck; coupling to orchestrator

**Enterprise Recommendation:** Use orchestration for complex sagas (> 3 steps); choreography for simple event flows.

## Compensation Logic

Every step must have a compensating action:

| Step | Action | Compensating Action |
|------|--------|---------------------|
| 1 | Reserve Inventory | Release Inventory |
| 2 | Charge Payment | Refund Payment |
| 3 | Create Shipment | Cancel Shipment |
| 4 | Send Confirmation | Send Cancellation |

## Implementation Example (Orchestration)

```typescript
class OrderSaga {
  async execute(orderId: string) {
    try {
      await this.paymentService.charge(orderId);
      await this.inventoryService.reserve(orderId);
      await this.shippingService.schedule(orderId);
      await this.notificationService.confirm(orderId);
    } catch (error) {
      await this.compensate(orderId, error.step);
    }
  }

  private async compensate(orderId: string, failedStep: string) {
    const compensations = {
      'shipping': [this.inventoryService.release, this.paymentService.refund],
      'inventory': [this.paymentService.refund],
    };
    for (const fn of compensations[failedStep] || []) {
      await fn(orderId).catch(console.error);
    }
  }
}
```

## State Management

Sagas must be durable — store state in a database, not in-memory.

```sql
CREATE TABLE saga_state (
  saga_id UUID PRIMARY KEY,
  saga_type VARCHAR(100),
  current_step VARCHAR(100),
  status VARCHAR(20),  -- STARTED, COMPLETED, COMPENSATING, FAILED
  payload JSONB,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

## Technology Choices

| Technology | Type | Use Case |
|------------|------|----------|
| Axon Framework | Orchestration | Java microservices |
| Conductor (Netflix) | Orchestration | Polyglot, workflow-heavy |
| Temporal.io | Orchestration | Long-running workflows, retries |
| Kafka + custom | Choreography | High-throughput event flows |
| AWS Step Functions | Orchestration | Serverless, AWS-native |

## Enterprise Usage

- **Project DELTA**: Saga for order fulfilment (payment → inventory → shipping) — 99.97% success rate
- **Project EPSILON**: Choreography-based saga for loan origination workflow (7-step, 3-day SLA)
- **Project ZETA**: Temporal.io for insurance claims processing with human-approval steps

## Pitfalls

1. **Missing compensations**: Every action needs one before going to production
2. **Non-idempotent compensations**: Compensations may be called multiple times; handle duplicates
3. **Saga state loss**: Use durable storage (database), never in-memory state
4. **Cascading failures**: Implement circuit breakers on individual saga steps

## Related Patterns

- CQRS (read model for saga state queries)
- Outbox Pattern (reliable event publishing from saga steps)
- Circuit Breaker (resilience for individual steps)
