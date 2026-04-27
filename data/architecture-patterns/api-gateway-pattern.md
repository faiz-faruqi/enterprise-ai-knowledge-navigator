# API Gateway Pattern

**Tags:** api gateway, microservices, routing, rate limiting, authentication, load balancing

## Overview

The API Gateway acts as the single entry point for all client requests, routing them to appropriate backend services while handling cross-cutting concerns like authentication, rate limiting, SSL termination, and observability.

## Responsibilities

### Core (Required)
- **Request routing**: Path/host-based routing to backend services
- **Authentication**: Validate JWT tokens; reject unauthenticated requests
- **Rate limiting**: Protect backends from overload
- **SSL termination**: Handle TLS at the edge; backends use plain HTTP internally
- **Load balancing**: Distribute traffic across service instances

### Extended (Recommended)
- **Request/response transformation**: Schema translation for legacy backends
- **Circuit breaking**: Fail fast when backends are unhealthy
- **Caching**: Cache GET responses (with proper cache-control headers)
- **Observability**: Emit metrics, access logs, distributed trace headers

## Architecture

```
Internet
   │
   ▼
┌─────────────────────────────┐
│         API Gateway         │
│  WAF → Auth → Rate Limit    │
│  → Router → Load Balancer   │
└──────┬──────────────────────┘
       │
┌──────┴──────────────────────────────┐
│                                     │
▼                                     ▼
Order Service                  Product Service
(Port 8080)                    (Port 8081)
```

## Technology Options

| Technology | Type | Best For |
|------------|------|----------|
| Kong | OSS / Enterprise | High performance, plugin ecosystem |
| AWS API Gateway | Managed | AWS-native, serverless |
| NGINX | Reverse proxy | Simple routing, high performance |
| Traefik | OSS | Kubernetes-native, auto-discovery |
| Istio Ingress | Service mesh | Kubernetes, advanced traffic management |
| Azure API Management | Managed | Azure-native, developer portal |

**Enterprise Default:** Kong (on-premises) + AWS API Gateway (cloud)

## Configuration Example (Kong)

```yaml
services:
  - name: order-service
    url: http://order-service:8080
    routes:
      - name: orders-api
        paths: ["/api/v1/orders"]
        methods: ["GET", "POST"]
    plugins:
      - name: jwt
        config:
          secret_is_base64: false
      - name: rate-limiting
        config:
          minute: 100
          policy: redis
      - name: prometheus
```

## Authentication Patterns

### JWT Validation at Gateway
```
Client → Gateway (validates JWT) → Backend (trusts X-User-Id header)
```
- Gateway validates signature and expiry
- Passes `X-User-Id`, `X-User-Roles` headers downstream
- Backends skip auth entirely — trust gateway

### API Keys (External Partners)
- Issue API keys via developer portal
- Gateway maps key → client identity
- Rate limits per key (not per IP)

## Rate Limiting Strategy

| Client Type | Requests/Minute | Burst |
|-------------|-----------------|-------|
| Anonymous | 10 | 20 |
| Authenticated | 100 | 200 |
| Partner | 1,000 | 2,000 |
| Internal | Unlimited | — |

## Routing Patterns

### Path-Based Routing
```
/api/v1/orders/* → order-service
/api/v1/products/* → product-service
/api/v1/users/* → user-service
```

### Version Routing
```
/api/v1/* → service:v1 (stable)
/api/v2/* → service:v2 (new version)
```

### Canary Routing (Traffic Splitting)
```
90% /api/v1/* → order-service:v1
10% /api/v1/* → order-service:v2 (canary)
```

## Observability

Required metrics from the gateway:
- Request rate (by service, route, status code)
- Latency (p50, p95, p99 per route)
- Error rate (4xx, 5xx per route)
- Cache hit ratio (for cached routes)

Access log format: JSON with trace ID, client ID, upstream service, response time.

## Enterprise Usage

- **Project ALPHA**: Kong gateway for 15 microservices — reduced auth boilerplate by 80%
- **Project BETA**: AWS API Gateway + Lambda authoriser for serverless APIs
- **Project ZETA**: Traefik on Kubernetes with automatic Let's Encrypt certificate management

## Pitfalls

1. **God gateway**: Move business logic to services; gateway handles only cross-cutting concerns
2. **No circuit breaking**: Without it, a slow backend cascades to all clients
3. **Missing correlation IDs**: Inject `X-Correlation-Id` at the gateway to enable end-to-end tracing
4. **Over-caching**: Validate cache-control headers carefully; stale data breaks business logic

## Related Patterns

- Backend for Frontend (BFF): Specialised gateway per client type
- Service Mesh: Complements API gateway for east-west (internal) traffic
- Circuit Breaker: Applied at the gateway for upstream resilience
