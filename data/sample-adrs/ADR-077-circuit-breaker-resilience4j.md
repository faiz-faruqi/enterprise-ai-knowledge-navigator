# ADR-077: Circuit Breaker Library Selection - Resilience4j

**Date:** 2024-05-02
**Status:** Accepted
**Decision:** Adopt Resilience4j for circuit breaking and fallback handling across JVM services

## Context

Three separate teams had hand-rolled their own retry/timeout logic for
calling downstream services, with inconsistent behavior and no shared
metrics. We needed one standard library for circuit breakers, rate limiters,
bulkheads, and fallback strategies across all JVM-based microservices.

## Options Considered

| Library | Pros | Cons |
|---|---|---|
| **Resilience4j** | Lightweight, functional, no Hystrix dependency, active maintenance | Requires wiring per-call, less "batteries included" |
| **Hystrix** | Mature, widely known | Netflix has stopped active development |
| **Custom in-house** | Full control | Duplicated effort, inconsistent behavior across teams |

## Decision

Adopt **Resilience4j** as the standard circuit breaker and fallback library.
Each service wraps outbound calls in a `CircuitBreaker` with a shared default
configuration (50% failure-rate threshold, 30s open-state wait, half-open
trial of 5 calls), and defines an explicit fallback method for the degraded
path.

## Consequences

**Positive:**
- Consistent circuit breaker behavior and metrics across all services
- Fallback logic is now explicit and testable instead of ad-hoc try/catch
- Lightweight footprint compared to Hystrix

**Negative:**
- Teams must explicitly annotate or wrap each outbound call — no automatic
  interception like some service mesh approaches provide
- Learning curve for teams unfamiliar with functional-style composition

## Lessons Learned

- Default failure-rate thresholds tuned for internal services were too
  aggressive for third-party APIs with naturally higher variance; per-service
  overrides were needed.
- Pairing every circuit breaker with an explicit fallback (rather than a bare
  exception) was the single biggest reliability improvement.

## Related ADRs

- ADR-001: Microservices Architecture Adoption
- ADR-003: Observability and Monitoring
