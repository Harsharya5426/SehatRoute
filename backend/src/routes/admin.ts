import { Router } from 'express';
import { requireAdmin } from '../middleware/auth.js';
import { Facility } from '../models/Facility.js';
import { Service } from '../models/Service.js';
import { AvailabilityReport } from '../models/AvailabilityReport.js';
import { SearchEvent } from '../models/SearchEvent.js';
import { calculateFreshnessScore, checkExpired } from '../services/confidence.js';

const router = Router();

// GET /api/v1/admin/overview
router.get('/admin/overview', requireAdmin, async (req, res) => {
  try {
    const now = new Date();
    const totalFacilities = await Facility.countDocuments({ isActive: true });
    const totalServices = await Service.countDocuments({ isActive: true });
    const allReports = await AvailabilityReport.find();
    const events = await SearchEvent.find();

    let freshReports = 0;
    let staleReports = 0;
    let unverifiedReports = 0;

    for (const rep of allReports) {
      const [_, ageHours] = calculateFreshnessScore(rep.reportedAt, now);
      const isExpired = checkExpired(rep.validUntil, now);

      if (rep.sourceType === 'USER_SUBMITTED' || rep.confirmationStatus === 'UNKNOWN') {
        unverifiedReports++;
      }
      if (ageHours > 72.0 || isExpired) {
        staleReports++;
      } else if (ageHours <= 24.0) {
        freshReports++;
      }
    }

    // Aggregate unmet search gaps
    const gapsByService: Record<string, number> = {};
    for (const ev of events) {
      if (ev.noSuitableResult) {
        const key = `${ev.serviceId || 'Unknown'} (${ev.state || 'All States'})`;
        gapsByService[key] = (gapsByService[key] || 0) + 1;
      }
    }

    const serviceGaps = Object.entries(gapsByService)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([serviceLocation, unmetSearches]) => ({ serviceLocation, unmetSearches }));

    const recentReports = await AvailabilityReport.find().sort({ reportedAt: -1 }).limit(8);
    const recentUpdates = [];

    for (const rep of recentReports) {
      const fac = await Facility.findOne({ facilityId: rep.facilityId });
      const srv = await Service.findOne({ serviceId: rep.serviceId });
      recentUpdates.push({
        reportId: rep.reportId,
        facilityId: rep.facilityId,
        facilityName: fac?.name || rep.facilityId,
        serviceName: srv?.name || rep.serviceId,
        status: rep.status,
        sourceType: rep.sourceType,
        reportedAt: rep.reportedAt,
        reviewStatus: rep.reviewStatus,
      });
    }

    res.json({
      totalFacilities,
      totalServices,
      totalReports: allReports.length,
      freshReports,
      staleReports,
      unverifiedReports,
      recentUpdates,
      serviceGaps,
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// GET /api/v1/admin/gaps
router.get('/admin/gaps', requireAdmin, async (req, res) => {
  try {
    const state = req.query.state as string | undefined;
    const filter: any = { noSuitableResult: true };
    if (state) filter.state = new RegExp(`^${state}$`, 'i');

    const events = await SearchEvent.find(filter).limit(50);
    res.json({ totalGaps: events.length, events });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// GET /api/v1/admin/stale-reports
router.get('/admin/stale-reports', requireAdmin, async (req, res) => {
  try {
    const now = new Date();
    const reports = await AvailabilityReport.find();
    const staleList = [];

    for (const rep of reports) {
      const [_, ageHours] = calculateFreshnessScore(rep.reportedAt, now);
      const isExpired = checkExpired(rep.validUntil, now);

      if (ageHours > 72.0 || isExpired) {
        const fac = await Facility.findOne({ facilityId: rep.facilityId });
        const srv = await Service.findOne({ serviceId: rep.serviceId });
        staleList.push({
          report: rep,
          facilityName: fac?.name || rep.facilityId,
          serviceName: srv?.name || rep.serviceId,
          ageHours: parseFloat(ageHours.toFixed(1)),
          isExpired,
        });
      }
    }

    res.json({ count: staleList.length, reports: staleList });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// PATCH /api/v1/admin/reports/:reportId/review
router.patch('/admin/reports/:reportId/review', requireAdmin, async (req, res) => {
  try {
    const statusAction = (req.query.status_action as string) || 'REVIEWED';
    const report = await AvailabilityReport.findOne({ reportId: req.params.reportId });
    if (!report) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }
    report.reviewStatus = statusAction;
    await report.save();
    res.json({ status: 'success', reportId: report.reportId, reviewStatus: statusAction });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
