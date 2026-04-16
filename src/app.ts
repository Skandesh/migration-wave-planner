import express, { type Express } from 'express';
import cors from 'cors';
import { z } from 'zod';
import { evaluateWave } from './domain/riskEngine.js';

const evaluateWaveSchema = z.object({
  servicesInWave: z.number().int().min(1).max(500),
  contractCoverage: z.number().min(0).max(100),
  trafficShiftPercent: z.number().min(0).max(100),
  errorBudgetBurn: z.number().min(0).max(10),
  checksumMismatchPercent: z.number().min(0).max(100),
  p95LatencyDeltaPercent: z.number().min(-100).max(400),
  criticalPaymentsPath: z.boolean().default(false),
});

export const createApp = (): Express => {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'migration-wave-planner',
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/waves/evaluate', (req, res) => {
    const parsed = evaluateWaveSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid request payload',
        details: parsed.error.flatten(),
      });
    }

    const result = evaluateWave(parsed.data);
    return res.status(200).json(result);
  });

  return app;
};
