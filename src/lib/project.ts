import crypto from "crypto";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .trim();
}

export function extractClientName(databaseTitle: string): string {
  return databaseTitle.replace(/^proyecto\s*-\s*/i, "").trim();
}

export function makeKey(databaseId: string, salt: string, len = 10): string {
  const hex = crypto
    .createHash("sha256")
    .update(`${databaseId}:${salt}`)
    .digest("hex");
  return hex.slice(0, len);
}

export function makeRouteKey(slug: string, key: string): string {
  return `${slug}-${key}`;
}

export function parseRouteKey(routeKey: string, keyLen = 10): { slug: string; key: string } | null {
  if (routeKey.length <= keyLen + 1) return null;

  const dashPos = routeKey.length - keyLen - 1;
  if (routeKey[dashPos] !== "-") return null;

  const key = routeKey.slice(-keyLen);
  const slug = routeKey.slice(0, dashPos);

  if (!/^[a-f0-9]+$/i.test(key)) return null;
  if (!slug) return null;

  return { slug, key };
}

export function isTransportesLuvan(slug: string) {
  return slug === "transportes-luvan";
}
