import { Router } from 'express';
import { config } from '../config.js';
import mongoose from 'mongoose';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'sehatroute-mern-api',
    dataMode: config.dataMode,
    region: config.awsRegion,
    bedrockEnabled: config.bedrockEnabled,
    environment: config.environment,
    mongoConnectionState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

export default router;
