import { Router } from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import os from 'os';
import fs from 'fs/promises';
import { auth } from '../middleware/auth';
import Product from '../models/Product';
import { extractReceiptText, parseReceiptTextToProducts } from '../lib/ocr';
import { checkAndMarkProductRecall } from '../services/recallService';
import { enrichProduct } from '../services/productIntelligence';

const router = Router();
const upload = multer({ dest: os.tmpdir() });

router.post('/receipt', auth, upload.single('file'), async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });
  if (!req.file) return res.status(400).json({ error: 'Missing image upload' });

  const filePath = req.file.path;
  try {
    const text = await extractReceiptText(filePath);
    const items = parseReceiptTextToProducts(text);

    const created: any[] = [];
    for (const item of items) {
      const doc = new Product({
        name: item.name,
        purchaseDate: item.purchaseDate ? new Date(item.purchaseDate) : undefined,
        userId: new mongoose.Types.ObjectId(req.userId),
        householdId: req.householdId ? new mongoose.Types.ObjectId(req.householdId) : undefined,
        isWishlist: false,
        isRecalled: false
      });
      await doc.save();
      try {
        await checkAndMarkProductRecall(doc);
      } catch (err) {
        console.error('Recall check failed for OCR product:', err);
      }
      try {
        await enrichProduct(doc, { source: 'receipt:ocr', hasRecallMatch: doc.isRecalled === true });
      } catch (err) {
        console.error('Product enrichment failed for OCR product:', err);
      }
      created.push(doc);
    }

    return res.status(201).json(created);
  } finally {
    try { await fs.unlink(filePath); } catch {}
  }
});

export default router;
