export type MigrationWaveInput = {
  servicesInWave: number;
  contractCoverage: number;
  trafficShiftPercent: number;
  errorBudgetBurn: number;
  checksumMismatchPercent: number;
  p95LatencyDeltaPercent: number;
  criticalPaymentsPath: boolean;
};

export type MigrationWaveOutput = {
  riskScore: number;
  rollbackProbability: number;
  decision: 'proceed' | 'hold' | 'rollback';
  reasons: string[];
  nextAction: string;
};
