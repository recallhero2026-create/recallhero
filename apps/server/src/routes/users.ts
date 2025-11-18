import { Router } from 'express';
import { auth } from '../middleware/auth';
import User from '../models/User';

const router = Router();

router.use(auth);

router.get('/me', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });
  const user = await User.findById(req.userId).lean();
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { _id, name, email, householdId, notificationPreferences } = user as any;
  return res.json({ id: _id, name, email, householdId, notificationPreferences });
});

router.put('/me/preferences', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });
  const updates = req.body || {};
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  user.set({ notificationPreferences: { ...user.notificationPreferences, ...updates } });
  await user.save();
  return res.json({ ok: true, notificationPreferences: user.notificationPreferences });
});

export default router;

