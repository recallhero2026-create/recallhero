// TODO: Replace stub with Google Vision or other OCR provider
// Extract text from an image file path. For now, return a hard-coded sample.
export async function extractReceiptText(imagePath: string): Promise<string> {
  // imagePath is unused in stub
  return `
WALMART SUPERCENTER
Milk 2% Gallon
Organic Eggs
TOTAL $10.98
Thank you for shopping!
`;
}

export function parseReceiptTextToProducts(text: string): { name: string; purchaseDate?: Date }[] {
  const ignore = [
    'total',
    'subtotal',
    'tax',
    'change',
    'card',
    'thank',
    'visa',
    'mastercard',
    'debit',
    'credit'
  ];

  const today = new Date();
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .filter((l) => !ignore.some((kw) => l.toLowerCase().includes(kw)));

  return lines.map((name) => ({ name, purchaseDate: today }));
}

export default { extractReceiptText, parseReceiptTextToProducts };

