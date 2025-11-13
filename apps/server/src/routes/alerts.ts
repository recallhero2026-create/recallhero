import { Router } from 'express';
import mongoose from 'mongoose';
import { auth } from '../middleware/auth';
import Product from '../models/Product';

const router = Router();

router.use(auth);

router.get('/', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });

  const userId = new mongoose.Types.ObjectId(req.userId);
  const products = await Product.find({ userId, isRecalled: true }).sort({ createdAt: -1 });
  return res.json(products);
});

export default router;

