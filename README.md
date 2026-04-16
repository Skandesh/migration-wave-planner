# Migration Wave Planner

A small decision service for staged production migrations.

It takes the rollout signals a team is already watching during a migration wave and returns one explicit operator call:

- `proceed`
- `hold`
- `rollback`

along with the reasons and the next action.

## What this project is

This repo is not the migration platform itself.

It does not:

- deploy services
- shift traffic
- run the service mesh
- replace observability

It does one narrower thing:

> given the current health of a migration wave, should the operator keep going, pause here, or revert now?

That is the core idea.

## Why it exists

The hard part of migrations is rarely the container move.

The hard part is the decision made while traffic is already live.

By the time a team is 20%, 30%, or 40% into a risky wave, the decision to continue or stop usually lives across:

- a latency dashboard
- an error-budget chart
- a contract test report
- a data integrity check
- a Slack thread
- and somebody's instinct

This service exists to collapse that scattered situation into one explicit decision surface.

## Real-world use case

The concrete story behind this repo is a commerce-platform migration.

A team is moving customer-facing services from an older deployment stack onto a new Kubernetes-based platform in controlled waves.

Earlier waves move lower-risk services such as:

- account
- profile
- search
- catalog

The riskier wave contains:

- `checkout-api`
- `order-service`
- `payment-orchestrator`
- `inventory-reservation`
- `fraud-check`

At that point, the question is no longer "can we technically migrate?"

The question becomes:

> with this much traffic already shifted, and these health signals in front of us, is the next increment safe?

That is the situation this repo is built for.

## When to use this

Use this service when:

- you are migrating in waves instead of doing a single cutover
- each wave already has measurable runtime signals
- the operator needs one clear continue-or-stop recommendation
- the wave touches services where a bad decision is expensive
- you want deterministic behavior instead of judgment living only in chat

## When not to use this

Do not use this as:

- a replacement for deployment automation
- a replacement for monitoring
- a universal release strategy engine
- a production-grade control plane for dozens of teams without more hardening

This repo is a focused decision service. Its strength comes from staying focused.

## Diagram

This is the compact operator-view of the service:

![Migration Wave Planner diagram](./docs/migration-wave-planner-diagram.png)

## What goes into the decision

The API accepts a small rollout snapshot:

- `servicesInWave`: how wide the blast radius is
- `contractCoverage`: how strong the safety rails are
- `trafficShiftPercent`: how much live traffic is already exposed
- `errorBudgetBurn`: whether reliability is already under stress
- `checksumMismatchPercent`: whether old and new paths still agree on data
- `p95LatencyDeltaPercent`: whether the new path is getting slower
- `criticalPaymentsPath`: whether the wave touches a high-cost business path

These are intentionally not abstract metrics. They map directly to the kinds of signals operators already use during a migration.

## How the service thinks

The risk engine is intentionally simple and deterministic.

It builds pressure from:

- scale
- traffic shift
- burn rate
- checksum mismatch
- latency increase
- critical-path penalty

and subtracts protection from:

- contract coverage

From there it calculates:

- `riskScore`
- `rollbackProbability`

and translates those into:

- `proceed`
- `hold`
- `rollback`

## Example request

```bash
curl -X POST http://localhost:4611/api/waves/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "servicesInWave": 28,
    "contractCoverage": 82,
    "trafficShiftPercent": 35,
    "errorBudgetBurn": 1.1,
    "checksumMismatchPercent": 0.03,
    "p95LatencyDeltaPercent": 8,
    "criticalPaymentsPath": true
  }'
```

## Example responses

### Proceed case

Input characteristics:

- moderate wave size
- strong contract coverage
- low burn and low mismatch
- no critical-path flag

Output:

```json
{
  "riskScore": 25,
  "rollbackProbability": 14,
  "decision": "proceed",
  "reasons": [
    "Signals are within controlled rollout tolerance."
  ],
  "nextAction": "Proceed with +10% traffic shift and monitor burn-rate for 10 minutes before the next increment."
}
```

### Hold case

Input characteristics:

- critical payments path
- contract coverage slips below the safe threshold
- wave is large enough that continuing would be uncomfortable

Output:

```json
{
  "riskScore": 73,
  "rollbackProbability": 50,
  "decision": "hold",
  "reasons": [
    "Contract coverage is below safe threshold (75%).",
    "Wave includes critical payments path; stricter gating required."
  ],
  "nextAction": "Hold this wave. Improve contracts/checksums and retry with smaller traffic increment."
}
```

### Rollback case

Input characteristics:

- high traffic already shifted
- weak contract coverage
- high error burn
- visible checksum drift
- critical path involved

Output:

```json
{
  "riskScore": 100,
  "rollbackProbability": 91,
  "decision": "rollback",
  "reasons": [
    "Contract coverage is below safe threshold (75%).",
    "Error budget burn is elevated (>=2x).",
    "Data checksum mismatch is above 0.05%.",
    "Traffic shift is aggressive for current reliability signals.",
    "Wave includes critical payments path; stricter gating required."
  ],
  "nextAction": "Rollback the latest shift, pin the previous stable version, and rerun checksum verification."
}
```

## What is actually in the repo

### Risk engine

A TypeScript domain module that computes the weighted score, derives rollback probability, assembles human-readable reasons, and returns the operator action.

### API layer

An Express app with Zod validation exposing:

- `GET /health`
- `POST /api/waves/evaluate`

### Tests

Vitest and Supertest cover:

- stable proceed behavior
- severe rollback behavior
- request/response contract verification

## Run locally

```bash
pnpm install
pnpm dev
```

Server starts on `http://localhost:4611`.

Health check:

```bash
curl http://localhost:4611/health
```

## Build and test

```bash
pnpm test
pnpm build
```

## What I would extend next

The next useful improvements would be:

1. explicit service identity in the payload, so a payments-heavy wave is modeled differently from a catalog wave
2. historical context windows instead of single-snapshot input
3. richer contract quality signals instead of one coverage number
4. tunable thresholds per migration type or domain

## In one sentence

This repo turns a fuzzy mid-migration production conversation into a runnable API that says: keep going, pause here, or roll it back now.
