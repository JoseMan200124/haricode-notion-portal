import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { TaskBoard } from "@/components/TaskBoard";
import { listProjectDatabases, listTasksForDatabase } from "@/lib/notion";
import { isTransportesLuvan, parseRouteKey } from "@/lib/project";

function rgba(rgb: string, a: number) {
  return `rgba(${rgb}, ${a})`;
}

export default async function ProjectPage({ params }: { params: { project: string } }) {
  const parsed = parseRouteKey(params.project, 10);
  if (!parsed) notFound();

  const projects = await listProjectDatabases();
  const project = projects.find((p) => p.routeKey === params.project);
  if (!project) notFound();

  const tasks = await listTasksForDatabase(project.databaseId);

  const luvan = isTransportesLuvan(project.slug);
  const accentRgb = luvan ? "26,159,79" : "255,58,31";
  const accentLineClass = luvan ? "bg-[rgb(26,159,79)]" : "bg-[rgb(var(--accent))]";

  return (
    <AppShell backHref="/">
      <section className="container-page pt-10">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-white/10 bg-white/5 p-8 sm:p-10 shadow-soft">
          <div className="pointer-events-none absolute inset-0">
            <div
              className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full blur-3xl"
              style={{ backgroundColor: rgba(accentRgb, 0.2) }}
            />
            <div
              className="absolute -right-40 -bottom-40 h-[520px] w-[520px] rounded-full blur-3xl"
              style={{ backgroundColor: "rgba(19,79,255,0.18)" }}
            />
          </div>

          <div className="relative">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-white/15 bg-black/20 px-4 py-2 text-xs text-white/70">
                Tablero
              </span>
              <span className={`h-2.5 w-2.5 rounded-full ${accentLineClass}`} />
            </div>

            <h1 className="mt-5 text-3xl sm:text-5xl font-extrabold tracking-tight">{project.clientName}</h1>
            <p className="mt-3 max-w-2xl text-sm sm:text-base text-white/70 leading-relaxed">
              Seguimiento por etapas y prioridades.
            </p>
          </div>
        </div>
      </section>

      <section className="container-page mt-10">
        <TaskBoard tasks={tasks} accentClass={accentLineClass} />
      </section>
    </AppShell>
  );
}
