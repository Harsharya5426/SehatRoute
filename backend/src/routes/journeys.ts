import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { JourneyPlan } from '../models/JourneyPlan.js';
import crypto from 'crypto';

const router = Router();

const DEFAULT_CHECKLIST = [
  'Call the facility telephone to reconfirm service availability before departing.',
  'Verify operating hours and doctor/technician presence for today.',
  'Ask if any specific preparation is required (e.g. 8-hour fasting for blood tests / full bladder for ultrasound).',
  'Carry identity card, previous test reports, and any doctor prescription.',
  'Arrange transportation and plan backup options.',
];

// GET /api/v1/journeys
router.get('/journeys', authenticate, async (req, res) => {
  try {
    const userSub = req.user?.sub || 'sub-patient-001';
    const plans = await JourneyPlan.find({ userSub }).sort({ createdAt: -1 });
    res.json(plans);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// POST /api/v1/journeys
router.post('/journeys', authenticate, async (req, res) => {
  try {
    const { serviceId, facilityId, notes, customItems } = req.body;
    const userSub = req.user?.sub || 'sub-patient-001';
    const now = new Date();
    const planId = `PLN-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const items = customItems
      ? customItems.map((text: string, idx: number) => ({ id: `chk-${idx + 1}`, text, completed: false }))
      : DEFAULT_CHECKLIST.map((text, idx) => ({ id: `chk-${idx + 1}`, text, completed: false }));

    const plan = await JourneyPlan.create({
      planId,
      userSub,
      serviceId,
      facilityId,
      checklist: items,
      status: 'Draft',
      notes,
      isDemoData: true,
    });

    res.status(201).json(plan);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// GET /api/v1/journeys/:planId
router.get('/journeys/:planId', authenticate, async (req, res) => {
  try {
    const userSub = req.user?.sub || 'sub-patient-001';
    const plan = await JourneyPlan.findOne({ planId: req.params.planId, userSub });
    if (!plan) {
      res.status(404).json({ error: 'Journey plan not found.' });
      return;
    }
    res.json(plan);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// PATCH /api/v1/journeys/:planId
router.patch('/journeys/:planId', authenticate, async (req, res) => {
  try {
    const userSub = req.user?.sub || 'sub-patient-001';
    const plan = await JourneyPlan.findOne({ planId: req.params.planId, userSub });
    if (!plan) {
      res.status(404).json({ error: 'Journey plan not found.' });
      return;
    }

    const { status, notes, checklist } = req.body;
    if (status) plan.status = status;
    if (notes !== undefined) plan.notes = notes;
    if (checklist) plan.checklist = checklist;

    await plan.save();
    res.json(plan);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
