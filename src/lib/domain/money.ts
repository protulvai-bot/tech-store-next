export const isMoney = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < 100_000_000;
export const formatTaka = (n: number): string => "৳" + Math.round(n).toLocaleString("en-US");
export const discountPercent = (price: number, old: number): number =>
  Number.isFinite(old) && old > price && price >= 0 ? Math.round(((old - price) / old) * 100) : 0;
