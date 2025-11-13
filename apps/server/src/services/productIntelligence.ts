import type { ProductDocument } from '../models/Product';

const STORE_WORDS = [
  'walmart', 'target', 'receipt', 'subtotal', 'total', 'thank you', 'thank-you', 'thankyou', 'visa', 'mastercard', 'debit', 'credit'
];

export function normalizeProductName(raw: string): string {
  let s = (raw || '').toLowerCase();
  s = s.replace(/[\s\t\n\r]+/g, ' ').trim();
  for (const w of STORE_WORDS) {
    const re = new RegExp(`(^|\b)${w}(\b|$)`, 'gi');
    s = s.replace(re, ' ');
  }
  s = s.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
  s = s.replace(/\s{2,}/g, ' ').trim();
  return s;
}

export function inferCategory(name: string, brand?: string): string | undefined {
  const q = normalizeProductName(name);
  const hay = `${q} ${brand ?? ''}`.toLowerCase();
  const has = (kw: string) => hay.includes(kw);

  if (['egg', 'milk', 'cheese', 'yogurt'].some(has)) return 'Groceries';
  if (['toy', 'lego', 'doll', 'kids', 'baby'].some(has)) return 'Baby & Kids';
  if (['tv', 'laptop', 'phone', 'tablet', 'xbox', 'playstation'].some(has)) return 'Electronics';
  if (['toaster', 'microwave', 'fridge', 'range', 'oven', 'washer', 'dryer'].some(has)) return 'Appliance';
  if (['dog', 'cat', 'pet', 'kibble', 'treats'].some(has)) return 'Pets';
  return 'Household';
}

export function computeTags(name: string, brand?: string): string[] {
  const q = normalizeProductName(name);
  const hay = `${q} ${brand ?? ''}`.toLowerCase();
  const tags = new Set<string>();
  const pushIf = (kw: string, tag?: string) => {
    if (hay.includes(kw)) tags.add(tag ?? kw);
  };

  ['egg', 'milk', 'cheese', 'yogurt', 'butter', 'dairy'].forEach((k) => pushIf(k, k));
  ['toy', 'lego', 'doll', 'kids', 'baby'].forEach((k) => pushIf(k, k));
  ['tv', 'laptop', 'phone', 'tablet', 'xbox', 'playstation'].forEach((k) => pushIf(k, k));
  ['toaster', 'microwave', 'fridge', 'range', 'oven', 'washer', 'dryer'].forEach((k) => pushIf(k, k));
  ['dog', 'cat', 'pet', 'kibble', 'treats'].forEach((k) => pushIf(k, k));

  return Array.from(tags);
}

export function computeConfidenceScore(source: string, hasRecallMatch: boolean, hasPurchaseDate: boolean): number {
  let base = 0.6; // OCR default
  if (source === 'manual') base = 0.8;
  if (source === 'receipt:ocr') base = 0.6;
  if (hasRecallMatch) base += 0.1;
  if (hasPurchaseDate) base += 0.1;
  if (base < 0) base = 0;
  if (base > 1) base = 1;
  return Math.round(base * 100) / 100; // round to 2 decimals for consistency
}

export async function enrichProduct(
  product: ProductDocument,
  opts?: { source?: string; hasRecallMatch?: boolean }
): Promise<ProductDocument> {
  const source = opts?.source ?? product.source ?? 'manual';
  const normalizedName = normalizeProductName(product.name);
  const category = inferCategory(product.name, product.brand);
  const tags = computeTags(product.name, product.brand);
  const hasPurchaseDate = !!product.purchaseDate;
  const confidenceScore = computeConfidenceScore(source, !!opts?.hasRecallMatch, hasPurchaseDate);

  product.normalizedName = normalizedName || product.name.toLowerCase();
  product.category = category;
  product.tags = tags;
  product.source = source;
  product.confidenceScore = confidenceScore;
  await product.save();
  return product;
}

export default {
  normalizeProductName,
  inferCategory,
  computeTags,
  computeConfidenceScore,
  enrichProduct,
};

