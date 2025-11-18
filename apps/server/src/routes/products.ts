import { Router } from 'express';
import { z } from 'zod';
import mongoose from 'mongoose';
import Product from '../models/Product';
import { auth } from '../middleware/auth';
import { checkAndMarkProductRecall } from '../services/recallService';
import { enrichProduct } from '../services/productIntelligence';

const router = Router();

router.use(auth);

const createSchema = z.object({
  name: z.string().min(1),
  brand: z.string().optional(),
  purchaseDate: z.string().optional(),
  isWishlist: z.boolean().optional(),
  source: z.string().optional(),
});

router.post('/products', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });

  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
  }

  const { name, brand, purchaseDate, isWishlist, source: sourceInput } = parsed.data;

  const source = sourceInput ?? (isWishlist ? 'wishlist:manual' : 'manual');

  const product = new Product({
    name,
    brand,
    purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined,
    userId: new mongoose.Types.ObjectId(req.userId),
    householdId: req.householdId ? new mongoose.Types.ObjectId(req.householdId) : undefined,
    isWishlist: isWishlist ?? false,
    isRecalled: false,
    source,
  });

  await product.save();
  try {
    await checkAndMarkProductRecall(product);
  } catch (err) {
    console.error('Recall check failed after product creation:', err);
  }
  try {
    await enrichProduct(product, { source, hasRecallMatch: product.isRecalled === true });
  } catch (err) {
    console.error('Product enrichment failed:', err);
  }
  return res.status(201).json(product);
});

router.get('/products', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });

  const filter = req.householdId
    ? { householdId: new mongoose.Types.ObjectId(req.householdId) }
    : { userId: new mongoose.Types.ObjectId(req.userId) };

  const products = await Product.find(filter).sort({ createdAt: -1 });
  return res.json(products);
});

const purchaseSchema = z.object({
  purchaseDate: z.string().min(1)
});

router.put('/products/:id/purchase', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });

  const parsed = purchaseSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten() });
  }

  const { id } = req.params;
  const { purchaseDate } = parsed.data;

  const update: any = { purchaseDate: new Date(purchaseDate), isWishlist: false };
  const product = await Product.findByIdAndUpdate(id, { $set: update }, { new: true });

  if (!product) return res.status(404).json({ error: 'Not found' });
  return res.json(product);
});

export default router;
