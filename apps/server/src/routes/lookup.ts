import { Router } from 'express';
import { auth } from '../middleware/auth';
import { lookupProductByBarcode } from '../services/upcLookupService';
import { findRecallsForProductName } from '../services/recallService';
import { computeConfidenceScore, computeTags, normalizeProductName, inferCategory } from '../services/productIntelligence';

const router = Router();

router.get('/lookupProduct', auth, async (req, res) => {
  const barcode = (req.query.barcode || '').toString();
  if (!barcode) return res.status(400).json({ error: 'barcode is required' });

  const info = await lookupProductByBarcode(barcode);
  if (!info) return res.status(404).json({ error: 'Product not found' });

  const normalizedName = normalizeProductName(info.name);
  const category = info.category || inferCategory(info.name, info.brand);
  const tags = computeTags(info.name, info.brand);
  const recall = await findRecallsForProductName(info.name);
  const recalled = !!recall;
  const confidenceScore = computeConfidenceScore('buycheck', recalled, false);

  return res.json({
    name: info.name,
    brand: info.brand,
    category,
    recalled,
    recallInfo: recall || undefined,
    normalizedName,
    tags,
    confidenceScore,
  });
});

export default router;

