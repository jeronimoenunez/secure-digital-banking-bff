# Threat Model (STRIDE) v0.1 — Secure Digital Banking Platform

## Scope
- Backend API (Express) as BFF
- Auth: Login, Access JWT, Refresh Token rotation
- Protected endpoints under /api

## Assets (what we protect)
- User identity (sessions, tokens)
- Account data (future)
- Secrets (JWT secrets, env vars)
- Logs (may contain sensitive traces)

## Entry Points
- POST /api/auth/login
- POST /api/auth/refresh
- POST /api/auth/logout
- GET /api/me
- (future) money movement endpoints

## Trust Boundaries
- Public Internet → API
- API → Token store (in-memory now, DB later)
- API → Observability/logging sink

## STRIDE Analysis (initial)
### S — Spoofing
- Risk: attacker uses stolen JWT
- Mitigations:
  - Access token short TTL
  - Refresh token rotation + server-side hash store
  - issuer/audience validation

### T — Tampering
- Risk: modifying requests (payload injection)
- Mitigations:
  - Zod validation on auth payloads
  - JSON body size limit
  - (future) schema validation for all routes

### R — Repudiation
- Risk: user denies actions / no traceability
- Mitigations:
  - requestId + structured logs
  - (future) audit log for sensitive actions

### I — Information Disclosure
- Risk: leaking token/PII in logs/errors
- Mitigations:
  - generic 401 errors
  - avoid logging Authorization header
  - centralized error handler
  - (future) log redaction

### D — Denial of Service
- Risk: brute force login, high request volume
- Mitigations (planned next):
  - rate limit on /login and /refresh
  - (future) captcha / progressive delay
  - payload size limits already applied

### E — Elevation of Privilege
- Risk: role escalation via token manipulation
- Mitigations:
  - verify JWT signature (no trusting client)
  - RBAC middleware (requireRole)
  - (future) permissions model + policy checks