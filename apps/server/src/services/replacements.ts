import type { ProductDocument } from '../models/Product';

export type ReplacementSuggestion = { name: string; link?: string; imageUrl?: string; price?: number };

async function getFetch(): Promise<typeof fetch> {
  if (typeof fetch !== 'undefined') return fetch as any;
  const mod = await import('node-fetch');
  return (mod as any).default as any;
}

export async function getReplacementSuggestions(product: ProductDocument): Promise<ReplacementSuggestion[]> {
  try {
    // If no external API configured, return a simple static list so UI has content
    const apiBase = process.env.REPLACEMENTS_API_BASE || '';
    if (!apiBase) {
      const base: ReplacementSuggestion[] = [
        { name: `Alternative for ${product.name}` },
        { name: 'Popular safe option', link: 'https://example.com/product' },
        { name: 'Editor’s choice', link: 'https://example.com/editors-choice' },
      ];
      return base.slice(0, 3);
    }

    // Example pattern for a generic search endpoint (not required to be real)
    const f = await getFetch();
    const url = `${apiBase}?q=${encodeURIComponent(product.normalizedName || product.name)}`;
    const resp = await f(url);
    if (!resp.ok) return [];
    const data = await resp.json();
    const items: ReplacementSuggestion[] = Array.isArray(data?.items)
      ? data.items.slice(0, 3).map((it: any) => ({
          name: it.title || it.name || 'Unknown',
          link: it.url || it.link,
          imageUrl: it.image || it.imageUrl,
          price: typeof it.price === 'number' ? it.price : undefined,
        }))
      : [];
    return items;
  } catch (e) {
    return [];
  }
}

export default { getReplacementSuggestions };

