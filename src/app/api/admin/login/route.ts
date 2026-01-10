import { NextResponse } from "next/server";
import {
  COOKIE_NAME,
  signAdminSession,
  validateAdminCredentials,
} from "@/lib/auth";

export async function POST(request: Request) {
  let body: any = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const email = String(body?.email || "");
  const password = String(body?.password || "");

  if (!validateAdminCredentials(email, password)) {
    return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 });
  }

  const token = await signAdminSession(email);
  const res = NextResponse.json({ ok: true });
  res.cookies.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
