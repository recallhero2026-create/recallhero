export type ReceiptItem = { name: string; purchaseDate?: string };

export async function extractReceiptItems(buffer: Buffer): Promise<ReceiptItem[]> {
  // Stub implementation: parse first 1-2 non-empty lines as items
  const text = buffer.toString('utf8');
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const items: ReceiptItem[] = [];
  for (const line of lines.slice(0, 2)) {
    items.push({ name: line });
  }

  if (items.length === 0) {
    items.push({ name: 'Sample Product', purchaseDate: new Date().toISOString().slice(0, 10) });
  }

  return items;
}

