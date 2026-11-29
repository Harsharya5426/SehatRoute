import { Router } from 'express';
import { requireProvider } from '../middleware/auth.js';
import { Facility } from '../models/Facility.js';
import { Service } from '../models/Service.js';
import { AvailabilityReport } from '../models/AvailabilityReport.js';
import crypto from 'crypto';

const router = Router();

// GET /api/v1/provider/facility
router.get('/provider/facility', requireProvider, async (req, res) => {
  try {
    const facilityId = req.user?.assignedFacilityId || 'FAC-001';
    const facility = await Facility.findOne({ facilityId });

    if (!facility) {
      res.status(404).json({ error: `Assigned facility '${facilityId}' not found.` });
      return;
    }

    const services = await Service.find({ isActive: true });
    const serviceStatusList = [];

    for (const srv of services) {
      const latest = await AvailabilityReport.findOne({
        facilityId: facility.facilityId,
        serviceId: srv.serviceId,
      }).sort({ reportedAt: -1 });

      serviceStatusList.push({
        serviceId: srv.serviceId,
        serviceName: srv.name,
        category: srv.category,
        latestStatus: latest?.status || 'UNKNOWN',
        quantityBand: latest?.quantityBand || 'NOT_APPLICABLE',
        lastReportedAt: latest?.reportedAt || null,
        validUntil: latest?.validUntil || null,
        note: latest?.note || null,
      });
    }

    res.json({
      facility,
      services: serviceStatusList,
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// GET /api/v1/provider/reports
router.get('/provider/reports', requireProvider, async (req, res) => {
  try {
    const facilityId = req.user?.assignedFacilityId || 'FAC-001';
    const reports = await AvailabilityReport.find({ facilityId }).sort({ reportedAt: -1 }).limit(50);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// POST /api/v1/provider/reports
router.post('/provider/reports', requireProvider, async (req, res) => {
  try {
    const facilityId = req.user?.assignedFacilityId || 'FAC-001';
    const facility = await Facility.findOne({ facilityId });

    if (!facility) {
      res.status(403).json({ error: 'Authenticated provider has no valid assigned facility.' });
      return;
    }

    const { serviceId, status, confirmationStatus = 'PROVIDER_CONFIRMED', validUntil, quantityBand = 'NOT_APPLICABLE', note } = req.body;

    const service = await Service.findOne({ serviceId });
    if (!service) {
      res.status(404).json({ error: `Service '${serviceId}' not found.` });
      return;
    }

    const now = new Date();
    const reportId = `REP-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const newReport = await AvailabilityReport.create({
      reportId,
      facilityId,
      serviceId,
      status,
      sourceType: 'PROVIDER_UPDATE',
      confirmationStatus,
      reportedBySub: req.user?.sub,
      reportedAt: now.toISOString(),
      validUntil,
      quantityBand,
      note,
      isDemoData: true,
      reviewStatus: 'REVIEWED',
    });

    res.status(201).json(newReport);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
