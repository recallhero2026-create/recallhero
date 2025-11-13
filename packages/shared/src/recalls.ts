export type RecallResult = {
  id: string | number;
  title: string;
  date?: string;
  hazard?: string;
  url?: string;
};

function getFetch(): typeof fetch {
  // Use global fetch if available; fallback to node-fetch when running in Node < 18
  if (typeof fetch !== 'undefined') return fetch as any;
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  return require('node-fetch');
}

export async function checkRecallByProductName(productName: string): Promise<RecallResult[]> {
  const base = 'https://www.saferproducts.gov/RestWebServices/Recall?format=json';
  const f = getFetch();
  try {
    const res = await f(base as any);
    if (!('ok' in res) || !(res as any).ok) throw new Error('Recall API request failed');
    const data = (await (res as any).json()) as any[];
    const q = productName.toLowerCase();
    const results = data.filter((item: any) => {
      const title = (item.Title || item.title || '').toString().toLowerCase();
      const desc = (item.Description || item.description || '').toString().toLowerCase();
      return title.includes(q) || desc.includes(q);
    });
    return results.slice(0, 10).map((item: any) => ({
      id: item.RecallID || item.RecallIDNumber || item.id || '',
      title: item.Title || item.title || 'Recall',
      date: item.RecallDate || item.recallDate || item.Date || '',
      hazard: item.Hazard || item.hazard || '',
      url: item.URL || item.url || ''
    }));
  } catch (err) {
    return [];
  }
}

