import Link from "next/link";
import { AppShell } from "@/components/AppShell";

export default function NotFound() {
  return (
    <AppShell backHref="/">
      <div className="container-page py-16">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white/5 p-10 text-center shadow-soft">
          <div className="mx-auto h-2 w-24 rounded-full bg-[rgb(var(--accent))]" />
          <h1 className="mt-6 text-2xl font-semibold">No encontrado</h1>
          <p className="mt-2 text-sm text-white/70">
            El enlace es inválido o no tienes acceso a este proyecto.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15 transition"
          >
            Volver a proyectos
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
