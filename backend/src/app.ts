import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import healthRouter from './routes/health.js';
import searchRouter from './routes/search.js';
import providerRouter from './routes/provider.js';
import journeysRouter from './routes/journeys.js';
import referralsRouter from './routes/referrals.js';
import adminRouter from './routes/admin.js';

export const app = express();

app.use(
  cors({
    origin: config.corsOrigins.includes('*') ? '*' : config.corsOrigins,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root Health
app.use(healthRouter);

// API v1 Routes
app.use('/api/v1', healthRouter);
app.use('/api/v1', searchRouter);
app.use('/api/v1', providerRouter);
app.use('/api/v1', journeysRouter);
app.use('/api/v1', referralsRouter);
app.use('/api/v1', adminRouter);

export default app;
