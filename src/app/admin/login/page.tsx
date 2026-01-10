"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";

function normalizeNextParam(nextParam: string | null): string {
  // Evita open-redirect: solo permitimos rutas internas tipo "/admin"
  const candidate = (nextParam ?? "").trim();
  if (!candidate) return "/admin";
  if (!candidate.startsWith("/")) return "/admin";
  if (candidate.startsWith("//")) return "/admin";
  return candidate;
}

function AdminLoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = normalizeNextParam(searchParams.get("next"));

  const [email, setEmail] = useState("jdman@haricode.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return email.trim().length > 3 && password.trim().length > 0;
  }, [email, password]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error || "No autorizado");
        setLoading(false);
        return;
      }

      setLoading(false);
      router.replace(next);
      router.refresh();
    } catch (err) {
      setLoading(false);
      setError("Error de red. Intenta de nuevo.");
    }
  }

  return (
      <main className="container-page py-12">
        <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur-xl">
          <h1 className="text-xl font-semibold">Acceso administrador</h1>
          <p className="mt-2 text-sm text-white/70">
            Inicia sesión para ver y administrar los enlaces privados.
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Correo</label>
              <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none ring-0 placeholder:text-white/40 focus:border-white/20"
                  placeholder="jdman@haricode.com"
                  autoComplete="email"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Contraseña</label>
              <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none ring-0 placeholder:text-white/40 focus:border-white/20"
                  placeholder="••••••••"
                  autoComplete="current-password"
              />
            </div>

            {error ? (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                  {error}
                </div>
            ) : null}

            <button
                type="submit"
                disabled={!canSubmit || loading}
                className="w-full rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-black transition-opacity disabled:opacity-60"
            >
              {loading ? "Ingresando..." : "Ingresar"}
            </button>
          </form>
        </div>
      </main>
  );
}

export default function AdminLoginPage() {
  return (
      <AppShell>
        <Suspense
            fallback={
              <main className="container-page py-12">
                <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 shadow-glow backdrop-blur-xl">
                  <div className="text-sm text-white/70">Cargando…</div>
                </div>
              </main>
            }
        >
          <AdminLoginInner />
        </Suspense>
      </AppShell>
  );
}
