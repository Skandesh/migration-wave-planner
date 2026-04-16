# Migration Wave Planner

Standalone migration-wave planning service with deterministic risk scoring and rollback gating.

## What this product does

- Evaluates migration waves using reliability and delivery signals.
- Produces a concrete decision: `proceed`, `hold`, or `rollback`.
- Returns explicit reasons and recommended next action.

## Diagram

This is the compact operator-view of the service:

![Migration Wave Planner diagram](./docs/migration-wave-planner-diagram.png)

Editable sources:

- Mermaid source: [./docs/migration-wave-planner.mmd](./docs/migration-wave-planner.mmd)
- Excalidraw-style SVG export: [./docs/migration-wave-planner-diagram.svg](./docs/migration-wave-planner-diagram.svg)

## Run locally

```bash
pnpm install
pnpm dev
```

Server starts on `http://localhost:4611`.

## API

### Health

```bash
curl http://localhost:4611/health
```

### Evaluate migration wave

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
    "criticalPaymentsPath": false
  }'
```

## Tests

```bash
pnpm test
```
