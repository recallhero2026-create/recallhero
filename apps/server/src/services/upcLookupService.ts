import { normalizeProductName } from './productIntelligence';

export interface UpcLookupResult {
  name: string;
  brand?: string;
  category?: string;
}

async function getFetch(): Promise<typeof fetch> {
  if (typeof fetch !== 'undefined') return fetch as any;
  const mod = await import('node-fetch');
  return (mod as any).default as any;
}

export async function lookupProductByBarcode(barcode: string): Promise<UpcLookupResult | null> {
  try {
    if (!barcode || typeof barcode !== 'string') return null;

    if (process.env.DISABLE_UPC_LOOKUP) {
      if (barcode === '000000000000') return null;
      return { name: 'Sample Product', brand: 'SampleBrand', category: 'SampleCategory' };
    }

    const base = process.env.UPCITEMDB_API_BASE || 'https://api.upcitemdb.com/prod/trial/lookup';
    const url = `${base}${base.includes('?') ? '&' : '?'}upc=${encodeURIComponent(barcode)}`;
    const f = await getFetch();
    const headers: Record<string, string> = {};
    if (process.env.UPCITEMDB_API_KEY) headers['apikey'] = process.env.UPCITEMDB_API_KEY;
    const resp = await f(url, { headers } as any);
    if (!resp.ok) return null;
    const data = await resp.json();
    // UPCItemDB returns { items: [ { title, brand, category, ... } ] }
    const item = Array.isArray(data?.items) && data.items.length > 0 ? data.items[0] : null;
    if (!item) return null;
    const title: string = item.title || item.description || item.name || '';
    const brand: string | undefined = item.brand || item.manufacturer || undefined;
    const category: string | undefined = item.category || undefined;
    const name = normalizeProductName(title) || title.toLowerCase();
    return { name, brand, category };
  } catch (_e) {
    return null;
  }
}

export default { lookupProductByBarcode };

