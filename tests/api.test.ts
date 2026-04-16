import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('POST /api/waves/evaluate', () => {
  it('evaluates migration wave', async () => {
    const app = createApp();

    const response = await request(app).post('/api/waves/evaluate').send({
      servicesInWave: 22,
      contractCoverage: 84,
      trafficShiftPercent: 32,
      errorBudgetBurn: 1.2,
      checksumMismatchPercent: 0.03,
      p95LatencyDeltaPercent: 7,
      criticalPaymentsPath: false,
    });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('riskScore');
    expect(response.body).toHaveProperty('decision');
  });
});
