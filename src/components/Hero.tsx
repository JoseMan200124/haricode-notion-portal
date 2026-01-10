import { HaricodeLogo } from "@/components/Brand/HaricodeLogo";

export function Hero() {
    return (
        <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5 shadow-soft backdrop-blur-xl">
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-haricode-red/20 blur-3xl" />
                <div className="absolute -right-24 top-8 h-96 w-96 rounded-full bg-haricode-blue/20 blur-3xl" />
                <div className="absolute inset-0 bg-[radial-gradient(900px_500px_at_30%_20%,rgba(255,255,255,0.08),transparent_55%)]" />
            </div>

            <div className="relative p-7 sm:p-10">
                <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs text-white/70">
                    <span className="inline-block h-2 w-2 rounded-full bg-haricode-red" />
                    Haricode · Portal de Proyectos (Notion)
                </div>

                <div className="mt-6">
                    <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
                        Tableros privados por cliente, <span className="text-haricode-red">con UX premium</span>.
                    </h1>
                    <p className="mt-4 max-w-2xl text-sm text-white/70 sm:text-base">
                        Acceso por enlace único. Cada cliente ve solo su tablero, sin exposición de Notion.
                    </p>
                </div>

                <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <HaricodeLogo />
                    <div className="flex flex-wrap gap-2">
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">Enlace único</span>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">Anti-guessing</span>
                        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">UI/UX premium</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
