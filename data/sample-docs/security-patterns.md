# Enterprise Security Patterns — Reference Guide

**Tags:** security, authentication, authorization, oauth, jwt, zero-trust, encryption

## Overview

This document codifies enterprise-approved security patterns for microservices and cloud architectures. All new systems must implement patterns from this guide.

## Identity & Access Management

### OAuth 2.0 + OIDC (Recommended)
The enterprise standard for user authentication and API authorization.

```
Client → Authorization Server (Keycloak/Okta) → Access Token (JWT)
Client → Resource Server (with token) → Protected Resource
```

**Enterprise IdP:** Okta (primary), Azure AD (fallback)
**Token lifetime:** Access tokens: 15 minutes. Refresh tokens: 8 hours.

### Service-to-Service Authentication
Use mTLS with short-lived certificates issued by the internal PKI (Vault PKI).

- Certificate lifetime: 24 hours (auto-rotated by Vault Agent)
- No static API keys between internal services
- All service accounts registered in the service registry

## Secrets Management

**Approved:** HashiCorp Vault (on-premises), AWS Secrets Manager (cloud)
**Prohibited:** Secrets in environment variables, source code, or config files

Rotation policy:
- Database credentials: 30 days
- API keys: 90 days
- Certificates: 24 hours (automated)

## Data Protection

### Encryption at Rest
- AES-256-GCM for all persistent data
- Customer-managed keys via AWS KMS / Vault Transit
- Key rotation: annual (automatic)

### Encryption in Transit
- TLS 1.3 only (TLS 1.2 permitted for legacy until 2025)
- No self-signed certificates in production
- HSTS with preloading for all public endpoints

### PII / PHI Handling
- PII must be tokenised before storage (Vault Transform)
- PHI encryption requires HIPAA-approved key management
- Data masking required in all non-production environments

## Network Security

### Zero Trust Architecture
Treat all network traffic as untrusted, regardless of origin.

Principles:
1. Verify explicitly (authenticate every request)
2. Use least-privilege access
3. Assume breach (log, detect, respond)

Implementation:
- Service mesh (Istio) enforces mTLS between all pods
- Network policies deny all traffic by default; allow only declared routes
- No VPN-based implicit trust; use SPIFFE/SPIRE identities

### API Security
- Rate limiting: 1,000 req/min per client (adjustable by tier)
- Input validation: JSON Schema validation at the gateway
- SQL/NoSQL injection protection: parameterised queries only
- CORS: whitelist specific origins; never `*` in production

## Compliance Standards

| Standard | Applicable Systems | Key Requirements |
|----------|-------------------|------------------|
| HIPAA | Healthcare data | PHI encryption, audit log, BAA |
| PCI-DSS | Payment processing | PAN tokenisation, network segmentation |
| SOC 2 | All production | Access controls, monitoring, incident response |
| GDPR | EU user data | Data subject rights, lawful basis, DPA |
| ISO 27001 | All systems | ISMS, risk assessment, continuous improvement |

## Audit Logging

All production systems must emit audit logs for:
- Authentication events (success and failure)
- Authorisation decisions (especially denials)
- Data access events (PHI/PII)
- Configuration changes
- Privilege escalation

Log format: JSON to centralised SIEM (Splunk). Retention: 1 year online, 7 years archival.

## Threat Modelling

All new systems require a STRIDE threat model before production approval.

Mandatory mitigations:
- **Spoofing**: mTLS + OIDC
- **Tampering**: Digital signatures on critical events
- **Repudiation**: Immutable audit logs
- **Information Disclosure**: Encryption + access controls
- **Denial of Service**: Rate limiting + auto-scaling
- **Elevation of Privilege**: RBAC + least-privilege service accounts

## Reference Projects

- Project SHIELD: Zero-trust network rollout across 40 microservices
- Project VAULT: Secrets management migration from environment variables to HashiCorp Vault
- Project SENTINEL: SIEM integration and automated threat detection
