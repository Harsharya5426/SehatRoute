import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { connectDB, disconnectDB } from '../db.js';
import { seedDatabase } from '../seed/seedData.js';

beforeAll(async () => {
  await connectDB();
  await seedDatabase();
});

afterAll(async () => {
  await disconnectDB();
});

describe('MERN API Endpoints', () => {
  it('GET /health should return 200 and SIMULATED dataMode', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('sehatroute-mern-api');
    expect(res.body.dataMode).toBe('SIMULATED');
  });

  it('GET /api/v1/services should return healthcare services catalog', async () => {
    const res = await request(app).get('/api/v1/services');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(10);
    const ids = res.body.map((s: any) => s.serviceId);
    expect(ids).toContain('SRV-ULTRASOUND');
    expect(ids).toContain('SRV-CBC');
  });

  it('GET /api/v1/search should return ranked facilities in Lucknow for Ultrasound', async () => {
    const res = await request(app).get('/api/v1/search?serviceId=SRV-ULTRASOUND&state=Uttar%20Pradesh&city=Lucknow');
    expect(res.status).toBe(200);
    expect(res.body.totalResults).toBeGreaterThanOrEqual(2);
    const top = res.body.results[0];
    expect(top.facilityId).toBe('FAC-001');
    expect(top.confidenceScore).toBeGreaterThanOrEqual(80);
    expect(top.confidenceBand).toBe('STRONG_EVIDENCE');
  });

  it('POST /api/v1/search/explain should return structured explanation with disclaimer', async () => {
    const res = await request(app)
      .post('/api/v1/search/explain')
      .send({
        serviceId: 'SRV-ULTRASOUND',
        resultIds: ['FAC-001', 'FAC-002'],
        language: 'en',
      });
    expect(res.status).toBe(200);
    expect(res.body.summary).toBeDefined();
    expect(res.body.recommendations).toBeInstanceOf(Array);
    expect(res.body.disclaimer).toBeDefined();
  });

  it('POST /api/v1/provider/reports should update status and reflect in patient search', async () => {
    // 1. Submit update
    const updateRes = await request(app)
      .post('/api/v1/provider/reports')
      .set('X-Demo-Role', 'provider')
      .set('X-Demo-User', 'provider-001')
      .send({
        serviceId: 'SRV-ULTRASOUND',
        status: 'LIMITED',
        quantityBand: 'LOW',
        note: 'Only emergency ultrasound slots available today.',
      });
    expect(updateRes.status).toBe(201);
    expect(updateRes.body.status).toBe('LIMITED');

    // 2. Search again as patient
    const searchRes = await request(app).get('/api/v1/search?serviceId=SRV-ULTRASOUND&state=Uttar%20Pradesh&city=Lucknow');
    expect(searchRes.status).toBe(200);
    const fac1 = searchRes.body.results.find((r: any) => r.facilityId === 'FAC-001');
    expect(fac1.status).toBe('LIMITED');
    expect(fac1.note).toContain('emergency ultrasound slots');
  });

  it('should enforce role authorization: patient forbidden on admin endpoint, admin allowed', async () => {
    const patientRes = await request(app)
      .get('/api/v1/admin/overview')
      .set('X-Demo-Role', 'patient');
    expect(patientRes.status).toBe(403);

    const adminRes = await request(app)
      .get('/api/v1/admin/overview')
      .set('X-Demo-Role', 'admin');
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.totalFacilities).toBeGreaterThanOrEqual(10);
    expect(adminRes.body.totalServices).toBeGreaterThanOrEqual(10);
  });

  it('POST /api/v1/journeys should create a pre-travel preparation checklist', async () => {
    const res = await request(app)
      .post('/api/v1/journeys')
      .set('X-Demo-Role', 'patient')
      .send({
        serviceId: 'SRV-ULTRASOUND',
        facilityId: 'FAC-001',
        notes: 'Departing early morning.',
      });
    expect(res.status).toBe(201);
    expect(res.body.planId).toMatch(/^PLN-/);
    expect(res.body.checklist.length).toBeGreaterThanOrEqual(4);
  });
});
