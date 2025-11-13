async function getFetch(): Promise<typeof fetch> {
  if (typeof fetch !== 'undefined') return fetch as any;
  const mod = await import('node-fetch');
  return (mod as any).default as any;
}

type RecallItem = {
  id: string | number;
  title: string;
  date?: string;
  hazard?: string;
  url?: string;
};

export async function findRecallsForProduct({
  name,
  brand
}: {
  name: string;
  brand?: string;
}): Promise<RecallItem[]> {
  const base = process.env.CPSC_API_BASE ||
    'https://www.saferproducts.gov/RestWebServices/Recall?format=json';

  try {
    const f = await getFetch();
    const res = await f(base as any);
    if (!res.ok) throw new Error(`Recall API error: ${res.status}`);
    const data = (await res.json()) as any[];

    const nameLC = name.toLowerCase();
    const brandLC = brand?.toLowerCase();

    const matches = data.filter((item: any) => {
      const title = (item.Title || item.title || '').toString().toLowerCase();
      const description = (item.Description || item.description || '').toString().toLowerCase();
      return (
        title.includes(nameLC) ||
        description.includes(nameLC) ||
        (!!brandLC && (title.includes(brandLC) || description.includes(brandLC)))
      );
    });

    return matches.slice(0, 10).map((item: any) => ({
      id: item.RecallID || item.RecallIDNumber || item.id || `${Date.now()}`,
      title: item.Title || item.title || 'Recall',
      date: item.RecallDate || item.recallDate || item.Date || '',
      hazard: item.Hazard || item.hazard || '',
      url: item.URL || item.url || ''
    }));
  } catch (err) {
    console.error('Recall fetch failed:', err);
    return [];
  }
}
