export const slugify = (t: string): string =>
  t.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "product";
export function uniqueSlug(base: string, taken: Set<string>): string {
  let s = slugify(base), n = 1;
  while (taken.has(s)) s = `${slugify(base)}-${++n}`;
  return s;
}
