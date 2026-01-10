export const COOKIE_NAME = "haricode_admin";

const DEFAULT_EMAIL = "jdman@haricode.com";
const DEFAULT_PASSWORD = "12345";

function toBase64Url(bytes: ArrayBuffer) {
  const uint8 = new Uint8Array(bytes);
  let str = "";
  for (let i = 0; i < uint8.length; i++) str += String.fromCharCode(uint8[i]);
  const b64 = btoa(str);
  return b64.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}

function secureEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

function adminEmail() {
  return (process.env.ADMIN_EMAIL || DEFAULT_EMAIL).trim().toLowerCase();
}

function adminPassword() {
  return (process.env.ADMIN_PASSWORD || DEFAULT_PASSWORD).trim();
}

function secret() {
  return (
    process.env.AUTH_SECRET ||
    process.env.HARICODE_LINK_SALT ||
    process.env.NOTION_TOKEN ||
    "dev-secret-change-me"
  );
}

async function hmac(payload: string) {
  const keyData = new TextEncoder().encode(secret());
  const key = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload),
  );
  return toBase64Url(sig);
}

export function validateAdminCredentials(email: string, password: string) {
  const e = (email || "").trim().toLowerCase();
  const p = (password || "").trim();
  return e === adminEmail() && secureEqual(p, adminPassword());
}

export async function signAdminSession(
  email: string,
  ttlSeconds = 60 * 60 * 24 * 7,
) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${(email || "").trim().toLowerCase()}.${exp}`;
  const sig = await hmac(payload);
  return `${payload}.${sig}`;
}

export async function verifyAdminSession(token: string | null | undefined) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [email, expStr, sig] = parts;
  if (!email || !expStr || !sig) return false;
  if (email.trim().toLowerCase() !== adminEmail()) return false;

  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= Math.floor(Date.now() / 1000)) return false;

  const payload = `${email}.${expStr}`;
  const expected = await hmac(payload);
  return secureEqual(sig, expected);
}

export function adminDefaults() {
  return { email: adminEmail(), password: adminPassword() };
}
