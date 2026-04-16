import { describe, expect, it } from 'vitest';
import { evaluateWave } from '../src/domain/riskEngine.js';

describe('evaluateWave', () => {
  it('returns proceed for stable migration signals', () => {
    const result = evaluateWave({
      servicesInWave: 18,
      contractCoverage: 90,
      trafficShiftPercent: 20,
      errorBudgetBurn: 0.8,
      checksumMismatchPercent: 0.01,
      p95LatencyDeltaPercent: 4,
      criticalPaymentsPath: false,
    });

    expect(result.decision).toBe('proceed');
    expect(result.riskScore).toBeLessThan(58);
  });

  it('returns rollback when risk is severe', () => {
    const result = evaluateWave({
      servicesInWave: 65,
      contractCoverage: 48,
      trafficShiftPercent: 70,
      errorBudgetBurn: 3.1,
      checksumMismatchPercent: 0.22,
      p95LatencyDeltaPercent: 36,
      criticalPaymentsPath: true,
    });

    expect(result.decision).toBe('rollback');
    expect(result.rollbackProbability).toBeGreaterThanOrEqual(55);
  });
});
