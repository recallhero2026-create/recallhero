import type { Product } from '../api/client';

export type ProductStatus = 'safe' | 'recalled' | 'needs';

// Derive a product status from available fields
// - Recalled when isRecalled === true
// - Needs attention when suggestion flags exist (suggestionCount/hasSuggestions/needsAttention) or low confidence / missing purchase date
// - Safe otherwise
export function getProductStatus(p: Product): ProductStatus {
  if (p.isRecalled) return 'recalled';
  // TODO: refine when backend exposes consistent suggestion flags
  const hasSuggestions = (p as any).suggestionCount > 0 || (p as any).hasSuggestions === true || (p as any).needsAttention === true;
  const lowConfidence = typeof p.confidenceScore === 'number' && p.confidenceScore < 0.3;
  const missingPurchase = !p.purchaseDate;
  if (hasSuggestions || lowConfidence || missingPurchase) return 'needs';
  return 'safe';
}

