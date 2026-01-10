import Link from "next/link";
import { AppShell } from "@/components/AppShell";

export default function HomePage() {
  return (
    <AppShell
      navRight={
        <Link
          href="/admin/login"
          className="inline-flex items-center justify-center rounded-full border border-white/15 bg-black/20 px-4 py-2 text-sm font-semibold text-white/80 hover:text-white hover:border-white/25 transition"
        >
          Iniciar sesión
        </Link>
      }
    >
      <section className="container-page pt-14 pb-20">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-white/10 bg-white/5 p-10 sm:p-14 shadow-soft">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[rgb(var(--accent))]/18 blur-3xl" />
            <div className="absolute -right-40 -bottom-40 h-[520px] w-[520px] rounded-full bg-[rgb(var(--accent2))]/16 blur-3xl" />
          </div>

          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-xs text-white/70">
              <span className="h-2 w-2 rounded-full bg-[rgb(var(--accent))]" />
              Haricode
            </div>

            <h1 className="mt-6 text-4xl sm:text-6xl font-extrabold tracking-tight">Haricode</h1>
            <p className="mt-4 max-w-xl text-sm sm:text-base text-white/70 leading-relaxed">
              Herramientas digitales a la medida.
            </p>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
