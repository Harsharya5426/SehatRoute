import { Router } from 'express';
import { Service } from '../models/Service.js';
import { Facility } from '../models/Facility.js';
import { AvailabilityReport } from '../models/AvailabilityReport.js';
import { SearchEvent } from '../models/SearchEvent.js';
import { computeReportConfidence } from '../services/confidence.js';
import { haversineDistance, computeDistanceScore, computeRankScore } from '../services/ranking.js';
import { explainResults } from '../services/bedrock.js';
import crypto from 'crypto';

const router = Router();

// GET /api/v1/services
router.get('/services', async (req, res) => {
  try {
    const services = await Service.find({ isActive: true });
    res.json(services);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// GET /api/v1/search
router.get('/search', async (req, res) => {
  try {
    const q = req.query.q as string | undefined;
    const serviceId = req.query.serviceId as string | undefined;
    const state = req.query.state as string | undefined;
    const city = req.query.city as string | undefined;
    const facilityType = req.query.facilityType as string | undefined;
    const minConfidence = req.query.minConfidence ? parseInt(req.query.minConfidence as string, 10) : 0;
    const userLat = req.query.userLat ? parseFloat(req.query.userLat as string) : undefined;
    const userLon = req.query.userLon ? parseFloat(req.query.userLon as string) : undefined;

    // 1. Target Service Resolution
    let targetService = null;
    let serviceMatchScore = 100.0;

    if (serviceId) {
      targetService = await Service.findOne({ serviceId });
    } else if (q) {
      const qLower = q.trim().toLowerCase();
      targetService = await Service.findOne({
        $or: [
          { serviceId: qLower },
          { name: { $regex: qLower, $options: 'i' } },
          { keywords: { $in: [qLower] } },
        ],
      });

      if (!targetService) {
        // Category fallback match
        targetService = await Service.findOne({
          category: { $regex: qLower, $options: 'i' },
        });
        if (targetService) serviceMatchScore = 70.0;
      }
    }

    if (!targetService) {
      targetService = await Service.findOne();
      if (targetService) serviceMatchScore = 70.0;
    }

    // 2. Query Facilities from MongoDB
    const filter: any = { isActive: true };
    if (state && state !== 'All States') filter.state = new RegExp(`^${state}$`, 'i');
    if (city && city !== 'All Cities') filter.city = new RegExp(`^${city}$`, 'i');
    if (facilityType) filter.type = new RegExp(`^${facilityType}$`, 'i');

    const facilities = await Facility.find(filter);

    const now = new Date();
    const results: any[] = [];

    for (const fac of facilities) {
      // Find latest AvailabilityReport in MongoDB
      const report = await AvailabilityReport.findOne({
        facilityId: fac.facilityId,
        serviceId: targetService?.serviceId || 'SRV-DEMO',
      }).sort({ reportedAt: -1 });

      let distanceKm: number | null = null;
      if (userLat !== undefined && userLon !== undefined && fac.latitude && fac.longitude) {
        distanceKm = haversineDistance(userLat, userLon, fac.latitude, fac.longitude);
      }
      const [distScore] = computeDistanceScore(distanceKm);

      const confResult = computeReportConfidence(report, false, now);
      if (confResult.score < minConfidence) continue;

      const rankScore = computeRankScore(confResult.score, serviceMatchScore, distScore);

      const statusVal = report?.status || 'UNKNOWN';
      const statusLabel = statusVal.replace(/_/g, ' ');

      const sourceType = report?.sourceType || 'UNKNOWN';
      const sourceTypeLabel = sourceType.replace(/_/g, ' ');

      const confirmationStatus = report?.confirmationStatus || 'UNKNOWN';
      const confirmationLabel = confirmationStatus.replace(/_/g, ' ');

      results.push({
        facilityId: fac.facilityId,
        facilityName: fac.name,
        facilityType: fac.type,
        addressLabel: fac.addressLabel,
        phone: fac.phone || 'Call facility directly',
        state: fac.state,
        city: fac.city,
        latitude: fac.latitude,
        longitude: fac.longitude,
        serviceId: targetService?.serviceId || 'SRV-UNKNOWN',
        serviceName: targetService?.name || (q || 'Service'),
        serviceCategory: targetService?.category || 'General',
        status: statusVal,
        statusLabel,
        confidenceScore: confResult.score,
        confidenceBand: confResult.band,
        confidenceBandLabel: confResult.bandLabel,
        sourceType,
        sourceTypeLabel,
        confirmationStatus,
        confirmationLabel,
        reportedAt: report?.reportedAt || now.toISOString(),
        validUntil: report?.validUntil,
        distanceKm,
        quantityBand: report?.quantityBand || 'NOT_APPLICABLE',
        note: report?.note,
        disclaimer: 'Simulated demo availability; call before travelling.',
        evidenceBreakdown: confResult.breakdown,
        rankScore,
      });
    }

    results.sort((a, b) => b.rankScore - a.rankScore);

    // 3. Log Search Event for Admin Analytics
    try {
      await SearchEvent.create({
        eventId: crypto.randomUUID().slice(0, 8),
        eventDate: now.toISOString().slice(0, 10),
        serviceId: targetService?.serviceId || 'UNKNOWN',
        keyword: q,
        state,
        city,
        resultCount: results.length,
        noSuitableResult: results.length === 0 || results.every((r) => r.status === 'UNAVAILABLE'),
        createdAt: now.toISOString(),
        isDemoData: true,
      });
    } catch {
      // Non-blocking log
    }

    res.json({
      query: q || (targetService ? targetService.name : ''),
      dataMode: 'SIMULATED',
      totalResults: results.length,
      results,
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// POST /api/v1/search/explain
router.post('/search/explain', async (req, res) => {
  try {
    const { serviceId, resultIds, language = 'en' } = req.body;
    const service = await Service.findOne({ serviceId });
    const serviceName = service?.name || serviceId;

    const rankedItems: any[] = [];
    const now = new Date();

    for (const facId of resultIds || []) {
      const fac = await Facility.findOne({ facilityId: facId });
      if (!fac) continue;

      const report = await AvailabilityReport.findOne({
        facilityId: fac.facilityId,
        serviceId,
      }).sort({ reportedAt: -1 });

      const conf = computeReportConfidence(report, false, now);

      rankedItems.push({
        facilityId: fac.facilityId,
        facilityName: fac.name,
        facilityType: fac.type,
        addressLabel: fac.addressLabel,
        phone: fac.phone,
        serviceId,
        serviceName,
        status: report?.status || 'UNKNOWN',
        confidenceScore: conf.score,
        confidenceBand: conf.band,
        confidenceBandLabel: conf.bandLabel,
        sourceType: report?.sourceType || 'UNKNOWN',
        confirmationStatus: report?.confirmationStatus || 'UNKNOWN',
        reportedAt: report?.reportedAt || now.toISOString(),
        validUntil: report?.validUntil,
        evidenceBreakdown: conf.breakdown,
      });
    }

    const explanation = await explainResults(serviceName, rankedItems, language);
    res.json(explanation);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
