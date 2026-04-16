import type { MigrationWaveInput, MigrationWaveOutput } from './types.js';

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

export const evaluateWave = (input: MigrationWaveInput): MigrationWaveOutput => {
  const pressureFromScale = input.servicesInWave * 0.85;
  const pressureFromTraffic = input.trafficShiftPercent * 0.62;
  const pressureFromBurn = input.errorBudgetBurn * 26;
  const pressureFromMismatch = input.checksumMismatchPercent * 45;
  const pressureFromLatency = Math.max(0, input.p95LatencyDeltaPercent) * 1.1;
  const protectionFromContracts = input.contractCoverage * 0.74;
  const criticalPathPenalty = input.criticalPaymentsPath ? 14 : 0;

  const rawRisk =
    8 +
    pressureFromScale +
    pressureFromTraffic +
    pressureFromBurn +
    pressureFromMismatch +
    pressureFromLatency +
    criticalPathPenalty -
    protectionFromContracts;

  const riskScore = clamp(Math.round(rawRisk), 0, 100);
  const rollbackProbability = clamp(
    Math.round(riskScore * 0.58 + input.errorBudgetBurn * 12 + input.checksumMismatchPercent * 19 - input.contractCoverage * 0.18),
    1,
    95,
  );

  const reasons: string[] = [];
  if (input.contractCoverage < 75) reasons.push('Contract coverage is below safe threshold (75%).');
  if (input.errorBudgetBurn >= 2) reasons.push('Error budget burn is elevated (>=2x).');
  if (input.checksumMismatchPercent > 0.05) reasons.push('Data checksum mismatch is above 0.05%.');
  if (input.trafficShiftPercent > 45) reasons.push('Traffic shift is aggressive for current reliability signals.');
  if (input.criticalPaymentsPath) reasons.push('Wave includes critical payments path; stricter gating required.');
  if (reasons.length === 0) reasons.push('Signals are within controlled rollout tolerance.');

  if (rollbackProbability >= 55 || input.errorBudgetBurn >= 2.5 || input.checksumMismatchPercent >= 0.12) {
    return {
      riskScore,
      rollbackProbability,
      decision: 'rollback',
      reasons,
      nextAction: 'Rollback the latest shift, pin the previous stable version, and rerun checksum verification.',
    };
  }

  if (riskScore >= 58 || rollbackProbability >= 36) {
    return {
      riskScore,
      rollbackProbability,
      decision: 'hold',
      reasons,
      nextAction: 'Hold this wave. Improve contracts/checksums and retry with smaller traffic increment.',
    };
  }

  return {
    riskScore,
    rollbackProbability,
    decision: 'proceed',
    reasons,
    nextAction: 'Proceed with +10% traffic shift and monitor burn-rate for 10 minutes before the next increment.',
  };
};
