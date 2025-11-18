// Minimal API client for RecallHero Web Client (Expo web)

export type User = {
  id?: string;
  _id?: string;
  name: string;
  email: string;
};

export type Product = {
  _id: string;
  name: string;
  brand?: string;
  purchaseDate: string; // ISO date string
  isWishlist?: boolean;
  isRecalled?: boolean;
  recallInfo?: {
    title?: string;
    recallDate?: string;
    url?: string;
  } | null;
  // Intelligence
  normalizedName?: string;
  category?: string;
  source?: string;
  confidenceScore?: number;
  tags?: string[];
};

export type AlertItem = {
  productId: string;
  name: string;
  normalizedName?: string;
  brand?: string;
  category?: string;
  purchaseDate?: string;
  confidenceScore?: number;
  recallInfo?: Product['recallInfo'];
  createdAt?: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  replacementSuggestions?: Array<{ name: string; link?: string; imageUrl?: string; price?: number }>;
};

export interface BuyCheckResult {
  name: string;
  brand?: string;
  category?: string;
  recalled: boolean;
  recallInfo?: Product['recallInfo'];
  normalizedName?: string;
  tags?: string[];
  confidenceScore?: number;
}

const API_BASE = (process.env.EXPO_PUBLIC_API_BASE_URL as string) || "http://localhost:4000";

async function handleJson<T>(resp: Response): Promise<T> {
  const text = await resp.text();
  const data = text ? JSON.parse(text) : {};
  if (!resp.ok) {
    const message = ((data && (data.message || data.error)) as string) || `Request failed (${resp.status})`;
    if (resp.status === 401) {
      const err = new Error("Unauthorized");
      // @ts-expect-error add status for upstream handling
      err.status = 401;
      throw err;
    }
    throw new Error(message);
  }
  return data as T;
}

export async function register(name: string, email: string, password: string): Promise<{ token: string; user?: User }>
{
  const resp = await fetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  return handleJson(resp);
}

export async function login(email: string, password: string): Promise<{ token: string; user?: User }>
{
  const resp = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleJson(resp);
}

export async function getProducts(token: string): Promise<Product[]> {
  const resp = await fetch(`${API_BASE}/api/products`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleJson(resp);
}

export async function addProduct(
  token: string,
  data: { name: string; brand?: string; purchaseDate?: string; isWishlist?: boolean; source?: string }
): Promise<Product> {
  const resp = await fetch(`${API_BASE}/api/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  return handleJson(resp);
}

export async function uploadReceipt(token: string, file: File): Promise<{ products?: Product[]; added?: number }>
{
  const form = new FormData();
  form.append("file", file);

  const resp = await fetch(`${API_BASE}/api/ocr/receipt`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  return handleJson(resp);
}

export async function getAlerts(token: string): Promise<AlertItem[]> {
  const resp = await fetch(`${API_BASE}/api/alerts`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleJson(resp);
}

export async function lookupProduct(token: string, barcode: string): Promise<BuyCheckResult> {
  const url = new URL(`${API_BASE}/api/lookupProduct`);
  url.searchParams.set('barcode', barcode);
  const resp = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleJson(resp);
}

// Wishlist
export async function getWishlist(token: string): Promise<Product[]> {
  const resp = await fetch(`${API_BASE}/api/wishlist`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleJson(resp);
}

export async function markPurchased(token: string, id: string, purchaseDate?: string): Promise<Product> {
  const resp = await fetch(`${API_BASE}/api/products/${id}/purchase`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ purchaseDate: purchaseDate || new Date().toISOString().slice(0, 10) }),
  });
  return handleJson(resp);
}

// Household
export async function getHouseholdCode(token: string): Promise<{ householdId: string }> {
  const resp = await fetch(`${API_BASE}/api/household/code`, { headers: { Authorization: `Bearer ${token}` } });
  return handleJson(resp);
}

export async function joinHousehold(token: string, inviteCode: string): Promise<{ ok: boolean; householdId: string }>{
  const resp = await fetch(`${API_BASE}/api/household/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ inviteCode }),
  });
  return handleJson(resp);
}

// User preferences
export async function getMe(token: string): Promise<{ id: string; name: string; email: string; householdId?: string; notificationPreferences?: { recalls?: boolean; maintenance?: boolean; suggestions?: boolean } }>{
  const resp = await fetch(`${API_BASE}/api/users/me`, { headers: { Authorization: `Bearer ${token}` } });
  return handleJson(resp);
}

export async function updatePreferences(
  token: string,
  prefs: { recalls?: boolean; maintenance?: boolean; suggestions?: boolean }
): Promise<{ ok: boolean; notificationPreferences: any }>{
  const resp = await fetch(`${API_BASE}/api/users/me/preferences`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(prefs),
  });
  return handleJson(resp);
}
