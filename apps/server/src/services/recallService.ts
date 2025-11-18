import Product, { ProductDocument, RecallInfo } from "../models/Product";
import { getReplacementSuggestions } from './replacements';

async function getFetch(): Promise<typeof fetch> {
  if (typeof fetch !== "undefined") return fetch as any;
  const mod = await import("node-fetch");
  return (mod as any).default as any;
}

export async function findRecallsForProductName(
  name: string
): Promise<RecallInfo | null> {
  if (process.env.DISABLE_RECALL_CHECK === '1' || process.env.NODE_ENV === 'test') {
    return null;
  }
  const base =
    process.env.CPSC_API_BASE ||
    "https://www.saferproducts.gov/RestWebServices/Recall?format=json";

  try {
    const f = await getFetch();
    const res = await f(base as any);
    if (!res.ok) throw new Error(`Recall API error: ${res.status}`);
    const data = (await res.json()) as any[];

    const q = name.trim().toLowerCase();
    const match = data.find((item: any) => {
      const title = (item.Title || item.title || "").toString().toLowerCase();
      const desc = (item.Description || item.description || "")
        .toString()
        .toLowerCase();
      return title.includes(q) || desc.includes(q);
    });

    if (!match) return null;

    const recall: RecallInfo = {
      recallId: (match.RecallID || match.RecallIDNumber || match.id || "").toString(),
      title: match.Title || match.title || undefined,
      url: match.URL || match.url || undefined,
      recallDate: match.RecallDate
        ? new Date(match.RecallDate)
        : match.recallDate
        ? new Date(match.recallDate)
        : undefined,
    };
    return recall;
  } catch (err) {
    console.error("Recall API request failed:", err);
    return null;
  }
}

export async function checkAndMarkProductRecall(
  product: ProductDocument
): Promise<ProductDocument> {
  if (process.env.DISABLE_RECALL_CHECK === '1' || process.env.NODE_ENV === 'test') {
    return product;
  }
  try {
    const recall = await findRecallsForProductName(product.name);
    if (recall) {
      product.isRecalled = true;
      product.recallInfo = recall;
      try {
        const suggestions = await getReplacementSuggestions(product);
        if (suggestions && suggestions.length) {
          product.replacementSuggestions = suggestions;
        }
      } catch {}
      await product.save();
    }
  } catch (err) {
    console.error("checkAndMarkProductRecall error:", err);
  }
  return product;
}

export default { findRecallsForProductName, checkAndMarkProductRecall };
