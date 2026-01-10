import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { LogoutButton } from "@/components/LogoutButton";
import { AdminProjectGrid } from "@/components/AdminProjectGrid";
import { listProjectDatabases } from "@/lib/notion";

export default async function AdminPage() {
  const projects = await listProjectDatabases();

  return (
    <AppShell navRight={<LogoutButton />}>
      <section className="container-page pt-10 sm:pt-14">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-white/10 bg-white/5 p-8 sm:p-10 shadow-soft">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[rgb(var(--accent))]/20 blur-3xl" />
            <div className="absolute -right-40 -bottom-40 h-[520px] w-[520px] rounded-full bg-[rgb(var(--accent2))]/18 blur-3xl" />
          </div>

          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-xs text-white/70">
              <span className="h-2 w-2 rounded-full bg-[rgb(var(--accent))]" />
              Admin · Enlaces privados
            </div>

            <h1 className="mt-5 text-3xl sm:text-5xl font-extrabold tracking-tight">
              Tableros privados por cliente,
              <span className="text-[rgb(var(--accent))]"> listos para compartir</span>.
            </h1>

            <p className="mt-4 max-w-2xl text-sm sm:text-base text-white/70 leading-relaxed">
              Esta vista solo es accesible para el administrador. Copia y comparte el enlace único de cada cliente.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page mt-10 pb-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Clientes</h2>
            <p className="mt-1 text-sm text-white/60">
              Detectados por nombre de base de datos: <span className="text-white/85">Proyecto -</span>
            </p>
          </div>

          <div className="text-xs text-white/45">{projects.length} proyecto(s)</div>
        </div>

        <div className="mt-6">
          {projects.length === 0 ? (
            <EmptyState
              title="No se encontraron proyectos"
              description="Asegúrate de compartir tus bases de datos 'Proyecto - …' con la integración de Notion (Share → Invite)."
            />
          ) : (
            <AdminProjectGrid projects={projects} />
          )}
        </div>
      </section>
    </AppShell>
  );
}
