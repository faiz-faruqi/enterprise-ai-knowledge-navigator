# Session Timeout Configuration Guide

**Tags:** authentication, jwt, security

## Overview

This guide covers how login session lifetimes are configured across the web
portal and API surface. It is unrelated to network-call timeouts or
service-to-service reliability — it governs how long a signed-in user stays
authenticated before being asked to log in again.

## Configuration

| Setting | Value | Notes |
|---|---|---|
| `JWT_ACCESS_TOKEN_TTL` | 15 minutes | Short-lived access token |
| `JWT_REFRESH_TOKEN_TTL` | 7 days | Refresh token, rotated on use |
| `SESSION_IDLE_TIMEOUT` | 30 minutes | Auto logout after inactivity |
| `SESSION_ABSOLUTE_TIMEOUT` | 12 hours | Hard cap regardless of activity |

## Idle vs Absolute Timeout

**Idle timeout** resets on every authenticated request; if a user goes quiet
for longer than the idle window, their session ends even if the absolute
window hasn't been reached.

**Absolute timeout** is a hard ceiling from the moment of login. Even an
active user is forced to re-authenticate once it's reached, to bound the
lifetime of any single session regardless of how it's being used.

## Changing These Values

Update the corresponding environment variables and redeploy the auth
service. There is no hot-reload for token TTLs since they are baked into
signed tokens at issuance time — changing the value only affects tokens
issued after the change.

## Related

- JWT Auth / RBAC (Governance & Trust cross-cutting concern)
- Security Patterns
