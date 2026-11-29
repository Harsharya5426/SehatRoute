import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { ReferralRelay } from '../models/ReferralRelay.js';
import crypto from 'crypto';

const router = Router();

// GET /api/v1/referrals
router.get('/referrals', authenticate, async (req, res) => {
  try {
    const referrals = await ReferralRelay.find().sort({ createdAt: -1 });
    res.json(referrals);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// POST /api/v1/referrals
router.post('/referrals', authenticate, async (req, res) => {
  try {
    const { fromFacilityId, toFacilityId, serviceCategory, syntheticPatientAlias, note } = req.body;
    const userSub = req.user?.sub || 'sub-patient-001';
    const referralId = `REF-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const referral = await ReferralRelay.create({
      referralId,
      createdBySub: userSub,
      fromFacilityId,
      toFacilityId,
      serviceCategory,
      syntheticPatientAlias,
      note,
      status: 'Created',
    });

    res.status(201).json(referral);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

// PATCH /api/v1/referrals/:referralId/status
router.patch('/referrals/:referralId/status', authenticate, async (req, res) => {
  try {
    const { new_status } = req.query;
    const referral = await ReferralRelay.findOne({ referralId: req.params.referralId });
    if (!referral) {
      res.status(404).json({ error: 'Referral not found.' });
      return;
    }
    if (new_status) referral.status = new_status as string;
    await referral.save();
    res.json(referral);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

export default router;
