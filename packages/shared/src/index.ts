export type User = { _id?: string; name: string; email: string; householdId?: string; pushToken?: string };
export type Product = { _id?: string; name: string; brand?: string; purchaseDate?: string; userId?: string; householdId?: string; isWishlist: boolean; isRecalled: boolean; recallInfo?: any };
export type Suggestion = { _id?: string; productId: string; message: string; createdAt: string; dismissed?: boolean };
export function assertEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error("Missing env " + name);
  return v;
}

export { checkRecallByProductName } from './recalls';
