# Incident Runbook: API Gateway Timeout Spike (INC-4521)

**Date:** 2024-02-11
**Severity:** SEV-2
**Status:** Resolved
**Tags:** incident-response, api-gateway, on-call, postmortem

## Summary

At 03:14 UTC the edge API gateway began returning `ERR_GATEWAY_TIMEOUT_504_SPIKE`
on roughly 18% of inbound requests. Tracked in JIRA-4521. On-call was paged
within 4 minutes; the spike was resolved by 03:52 UTC.

## Trigger

A downstream inventory service deployment (build 2024.02.11-rc3) removed a
connection-pool cap, allowing it to exhaust its own DB connections under
load. The gateway's default upstream timeout (30s) meant every stalled
request piled up instead of failing fast.

## Detection

- PagerDuty alert: `gateway-5xx-rate > 5%` fired at 03:14 UTC.
- Grafana dashboard `edge-gateway-latency` showed p99 latency climbing from
  120ms to 29,800ms over six minutes.

## Resolution Steps

1. Rolled back inventory service to build 2024.02.10-rc1 (03:31 UTC).
2. Manually recycled the gateway's upstream connection pool (03:44 UTC).
3. Confirmed error rate back under 0.1% by 03:52 UTC.

## Root Cause

Missing connection-pool ceiling on the inventory service's database client,
combined with an overly generous upstream timeout on the gateway that
masked the failure instead of shedding load quickly.

## Follow-Up Actions

- [x] Restore connection-pool cap on inventory service (JIRA-4522)
- [ ] Reduce gateway upstream timeout from 30s to 5s for non-idempotent routes
- [ ] Add a synthetic canary check for `ERR_GATEWAY_TIMEOUT_504_SPIKE` pattern

## Related

- INC-4521 (this incident)
- JIRA-4522 (connection pool fix)
- ADR-002: Message Queue Selection - Kafka vs RabbitMQ
