# Kubernetes Deployment Standards — Enterprise Guide

**Tags:** kubernetes, docker, deployment, helm, microservices, cloud, aws, azure, gcp

## Overview

This guide defines enterprise standards for deploying containerised applications on Kubernetes. All production workloads must comply with these standards.

## Cluster Architecture

### Multi-Region Setup
- **Primary region:** us-east-1 (AWS EKS)
- **DR region:** eu-west-1 (AWS EKS)
- **Edge:** Azure AKS (EMEA), GKE (APAC)

Active-Active for stateless services; Active-Passive for stateful workloads.

### Node Configuration
- Node type: `m5.2xlarge` (general), `r5.4xlarge` (memory-intensive)
- Managed node groups with auto-scaling (min 2, max 20 per zone)
- Spot instances for non-critical batch workloads (up to 70% cost reduction)

## Container Standards

### Base Images
- **Approved:** `distroless`, `alpine:3.19`, `ubi9-minimal`
- **Prohibited:** `ubuntu:latest`, `debian:latest` (use pinned versions)
- Image scanning: Triton/Snyk in CI; block images with HIGH/CRITICAL CVEs

### Resource Limits (Required)
```yaml
resources:
  requests:
    cpu: "100m"
    memory: "128Mi"
  limits:
    cpu: "500m"
    memory: "512Mi"
```
Never set `limits.cpu` higher than 4 cores without Architecture review.

### Health Probes (Required)
```yaml
livenessProbe:
  httpGet:
    path: /health/live
    port: 8080
  initialDelaySeconds: 30
  periodSeconds: 10
readinessProbe:
  httpGet:
    path: /health/ready
    port: 8080
  initialDelaySeconds: 5
  periodSeconds: 5
```

## Helm Chart Standards

All services must be deployed via Helm charts stored in the internal chart repository.

Required values:
- `image.repository`: Internal ECR/ACR registry
- `replicaCount`: Minimum 2 for production
- `podDisruptionBudget.minAvailable`: 1
- `autoscaling.enabled`: true for stateless services

## Deployment Strategy

### Rolling Update (Default)
```yaml
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxSurge: 1
    maxUnavailable: 0
```

### Blue-Green (High-risk deployments)
Use ArgoCD Rollouts with traffic weight shifting. Required for:
- Database schema changes
- Breaking API changes
- Payments-critical services

### Canary (Feature releases)
5% → 25% → 50% → 100% traffic over 30 minutes. Automatic rollback if error rate > 1%.

## Service Mesh (Istio)

All inter-service traffic routes through Istio:
- mTLS enforced cluster-wide (STRICT mode)
- Traffic policies defined in VirtualService + DestinationRule
- Circuit breaking configured for all external dependencies:
  ```yaml
  outlierDetection:
    consecutiveErrors: 5
    interval: 30s
    baseEjectionTime: 30s
  ```

## Observability

Required for all production services:
- **Metrics:** Prometheus annotations + Grafana dashboard (use shared template)
- **Logs:** Structured JSON to Fluentd → Elasticsearch
- **Traces:** OpenTelemetry → Jaeger (sample rate: 10% default, 100% on error)

SLOs to define and monitor:
- Availability: 99.9% (3 nines)
- Latency: p99 < 500ms
- Error rate: < 0.1%

## Cost Optimisation

- Use `Vertical Pod Autoscaler` in recommendation mode for 2 weeks before setting limits
- Spot instances for batch jobs (use interruption handlers)
- Enable `Cluster Autoscaler` with scale-down delay of 10 minutes
- Tag all resources with `team`, `project`, `cost-center` labels

## Reference Projects

- Project NOVA: Multi-region EKS rollout with Istio service mesh
- Project ATLAS: Helm chart library standardisation across 60 services
- Project ORBIT: Spot instance migration saving $120K/year
