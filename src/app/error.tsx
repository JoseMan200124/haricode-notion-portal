"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AppShell } from "@/components/AppShell";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="es">
      <body>
        <AppShell backHref="/">
          <div className="container-page py-16">
            <div className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-white/5 p-10 shadow-soft">
              <div className="mx-auto h-2 w-28 rounded-full bg-[rgb(var(--accent))]" />
              <h1 className="mt-6 text-2xl font-semibold">No se pudo cargar Notion</h1>
              <p className="mt-2 text-sm text-white/70 leading-relaxed">
                Revisa que:
                <br />• El token sea de una <b>integración</b> de Notion
                <br />• Cada base <b>“Proyecto - …”</b> esté compartida con la integración (Share → Invite)
                <br />• El nombre de la base empiece exactamente con <b>Proyecto -</b>
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => reset()}
                  className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15 transition"
                >
                  Reintentar
                </button>
                <Link
                  href="/admin/login"
                  className="rounded-full border border-white/15 bg-black/20 px-5 py-2.5 text-sm font-semibold text-white/85 hover:bg-black/25 transition"
                >
                  Acceso admin
                </Link>
              </div>

              <div className="mt-6 text-xs text-white/40">
                {error?.message ? "Detalle: " + error.message : ""}
              </div>
            </div>
          </div>
        </AppShell>
      </body>
    </html>
  );
}
