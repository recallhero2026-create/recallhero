import { Router } from 'express';
import { auth } from '../middleware/auth';
import User from '../models/User';
import mongoose from 'mongoose';

const router = Router();

router.use(auth);

router.get('/code', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json({ householdId: user.householdId?.toString() });
});

router.post('/invite', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json({ inviteCode: user.householdId?.toString() });
});

router.post('/join', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });
  const { inviteCode } = req.body || {};
  if (!inviteCode || typeof inviteCode !== 'string') {
    return res.status(400).json({ error: 'inviteCode is required' });
  }
  // Expect inviteCode to be a Mongo ObjectId string
  if (!mongoose.Types.ObjectId.isValid(inviteCode)) {
    return res.status(400).json({ error: 'Invalid invite code' });
  }
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.householdId = new mongoose.Types.ObjectId(inviteCode);
  await user.save();
  return res.json({ ok: true, householdId: user.householdId?.toString() });
});

export default router;

