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

  const computeSeverity = (p: any): 'HIGH' | 'MEDIUM' | 'LOW' => {
    const cat = (p.category || '').toString();
    const text = `${p?.recallInfo?.title || ''} ${p?.recallInfo?.description || ''}`.toLowerCase();
    const highWords = ['injury', 'fire', 'death', 'choking'];
    if (cat === 'Baby & Kids') return 'HIGH';
    if (highWords.some((w) => text.includes(w))) return 'HIGH';
    return 'MEDIUM';
  };

  const alerts = products.map((p) => ({
    productId: p._id,
    name: p.name,
    normalizedName: p.normalizedName,
    brand: p.brand,
    category: p.category,
    purchaseDate: p.purchaseDate,
    confidenceScore: p.confidenceScore,
    recallInfo: p.recallInfo,
    createdAt: p.createdAt,
    severity: computeSeverity(p),
    replacementSuggestions: p.replacementSuggestions,
  }));

  return res.json(alerts);
});

// Optional test email endpoint
router.post('/test-email', async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });

  const userId = new mongoose.Types.ObjectId(req.userId);
  const products = await Product.find({ userId, isRecalled: true }).sort({ createdAt: -1 });
  // Build a simple preview; for now just return JSON payload
  const subject = `RecallHero Alert: ${products.length} items with active recalls`;
  const lines = products.map((p) => `- ${p.name} [${p.category ?? 'Uncategorized'}] ${p.recallInfo?.title ?? ''}`);
  const text = [
    subject,
    '',
    ...lines,
  ].join('\n');

  console.log('[alerts:test-email] Would send email:', { to: req.userId, subject, text });
  return res.json({ subject, text });
});

export default router;
