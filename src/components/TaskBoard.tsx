"use client";

import { useMemo, useState } from "react";
import type { TaskItem } from "@/lib/types";
import { TaskCard } from "@/components/TaskCard";

function normalizeEstado(estado: string) {
  const t = (estado || "").trim();
  return t || "Sin estado";
}

function rankEstado(name: string) {
  const n = (name || "").trim().toLowerCase();
  if (!n || n === "sin estado") return 999;

  const has = (s: string) => n.includes(s);

  if (has("backlog")) return 10;
  if (has("por hacer") || has("pendiente") || has("to do") || has("todo")) return 20;
  if (has("en progreso") || has("progreso") || has("in progress")) return 30;
  if (has("bloque") || has("blocked")) return 40;
  if (
    has("revisión") ||
    has("revision") ||
    has("review") ||
    has("qa") ||
    has("testing") ||
    has("prueba")
  )
    return 50;
  if (has("listo") || has("ready")) return 60;
  if (has("hecho") || has("complet") || has("done") || has("final")) return 70;

  return 500;
}

function toggleInList(list: string[], value: string) {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

function cycleTag(include: string[], exclude: string[], tag: string) {
  if (include.includes(tag)) {
    return { include: include.filter((t) => t !== tag), exclude: toggleInList(exclude, tag) };
  }
  if (exclude.includes(tag)) {
    return { include, exclude: exclude.filter((t) => t !== tag) };
  }
  return { include: toggleInList(include, tag), exclude };
}

export function TaskBoard({
  tasks,
  accentClass,
}: {
  tasks: TaskItem[];
  accentClass: string;
}) {
  const [q, setQ] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [excludedTags, setExcludedTags] = useState<string[]>([]);
  const [onlyNoTags, setOnlyNoTags] = useState(false);
  const [tagMode, setTagMode] = useState<"any" | "all">("any");
  const [selectedEstado, setSelectedEstado] = useState<string>("");
  const [tagPickerOpen, setTagPickerOpen] = useState(false);
  const [tagSearch, setTagSearch] = useState("");

  const allTags = useMemo(() => {
    const s = new Set<string>();
    tasks.forEach((t) => t.tags.forEach((x) => s.add(x)));
    return Array.from(s).sort((a, b) => a.localeCompare(b, "es"));
  }, [tasks]);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return tasks.filter((t) => {
      const hayText = qq ? `${t.title} ${t.description}`.toLowerCase().includes(qq) : true;

      const noTagsOk = onlyNoTags ? t.tags.length === 0 : true;

      const excludedOk = excludedTags.length === 0 ? true : !excludedTags.some((x) => t.tags.includes(x));

      const tagsOk =
        onlyNoTags
          ? true
          : selectedTags.length === 0
            ? true
            : tagMode === "any"
              ? selectedTags.some((x) => t.tags.includes(x))
              : selectedTags.every((x) => t.tags.includes(x));

      return hayText && noTagsOk && excludedOk && tagsOk;
    });
  }, [tasks, q, selectedTags, excludedTags, tagMode, onlyNoTags]);

  const columns = useMemo(() => {
    const map = new Map<string, TaskItem[]>();

    for (const t of filtered) {
      const key = normalizeEstado(t.estado);
      const arr = map.get(key) || [];
      arr.push(t);
      map.set(key, arr);
    }

    const estados = Array.from(map.keys()).sort((a, b) => {
      const ra = rankEstado(a);
      const rb = rankEstado(b);
      if (ra !== rb) return ra - rb;
      return a.localeCompare(b, "es");
    });

    return estados.map((estado) => ({ estado, items: map.get(estado) || [] }));
  }, [filtered]);

  const estadoActual = useMemo(() => {
    if (columns.length === 0) return "";
    if (selectedEstado && columns.some((c) => c.estado === selectedEstado)) return selectedEstado;
    return columns[0].estado;
  }, [columns, selectedEstado]);

  const colActual = useMemo(() => {
    return columns.find((c) => c.estado === estadoActual) || null;
  }, [columns, estadoActual]);

  const disableMotion = tasks.length > 60;
  const visibleTags = useMemo(() => {
    const s = tagSearch.trim().toLowerCase();
    if (!s) return allTags;
    return allTags.filter((t) => t.toLowerCase().includes(s));
  }, [allTags, tagSearch]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por título o descripción…"
              className="w-full sm:w-[360px] rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none focus:border-white/20 focus:bg-black/25 transition"
            />

            <select
              value={tagMode}
              onChange={(e) => setTagMode(e.target.value as any)}
              className="w-full sm:w-[220px] rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-white/20 transition"
            >
              <option value="any" className="bg-black">
                Coincide cualquier tag
              </option>
              <option value="all" className="bg-black">
                Coinciden todos los tags
              </option>
            </select>
          </div>

          {allTags.length > 0 ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="text-xs text-white/55">Filtrar por tags</div>
                {selectedTags.length > 0 || excludedTags.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => { setOnlyNoTags(false); setSelectedTags([]); setExcludedTags([]); setTagSearch(""); }}
                    className="text-xs text-white/70 hover:text-white transition"
                  >
                    Limpiar
                  </button>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => { setOnlyNoTags(false); setSelectedTags([]); setExcludedTags([]); }}
                  className={`rounded-full border px-3 py-1 text-xs transition ${
                    selectedTags.length === 0 && excludedTags.length === 0
                      ? `border-white/20 bg-white/10 text-white`
                      : "border-white/10 bg-black/20 text-white/70 hover:text-white"
                  }`}
                >
                  Todos
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOnlyNoTags((v) => {
                      const next = !v;
                      if (next) { setSelectedTags([]); setExcludedTags([]); }
                      return next;
                    });
                  }}
                  className={`rounded-full border px-3 py-1 text-xs transition ${
                    onlyNoTags
                      ? `border-white/20 bg-white/10 text-white`
                      : "border-white/10 bg-black/20 text-white/70 hover:text-white"
                  }`}
                >
                  Sin tags
                </button>

                {allTags.slice(0, 12).map((t) => {
                  const on = selectedTags.includes(t);
                  const off = excludedTags.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setOnlyNoTags(false);
                        const next = cycleTag(selectedTags, excludedTags, t);
                        setSelectedTags(next.include);
                        setExcludedTags(next.exclude);
                      }}
                      className={`rounded-full border px-3 py-1 text-xs transition ${
                        on
                          ? `border-white/20 bg-white/10 text-white`
                          : off
                            ? "border-red-500/30 bg-red-500/10 text-red-100"
                            : "border-white/10 bg-black/20 text-white/70 hover:text-white"
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}

                {allTags.length > 12 ? (
                  <button
                    type="button"
                    onClick={() => setTagPickerOpen(true)}
                    className="rounded-full border border-white/10 bg-black/20 px-3 py-1 text-xs text-white/70 hover:text-white transition"
                  >
                    Más tags
                  </button>
                ) : null}
              </div>

              {(selectedTags.length > 0 || excludedTags.length > 0) && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {selectedTags.map((t) => (
                    <span key={`in-${t}`} className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-white">
                      + {t}
                    </span>
                  ))}
                  {excludedTags.map((t) => (
                    <span key={`ex-${t}`} className="rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs text-red-100">
                      − {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="text-xs text-white/45 mt-1">
          {filtered.length} / {tasks.length} tareas
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
          <div className={`mx-auto h-1 w-16 rounded-full ${accentClass}`} />
          <h3 className="mt-5 text-lg font-semibold">Sin resultados</h3>
          <p className="mt-2 text-sm text-white/70">Prueba ajustando tu búsqueda o los filtros.</p>
        </div>
      ) : (
        <>
          <div className="mt-6 md:hidden">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold tracking-tight">Etapas</h3>
              <div className="text-xs text-white/45">{filtered.length} tarea(s)</div>
            </div>

            <div className="mt-3 -mx-4 px-4 overflow-x-auto no-scrollbar">
              <div className="flex gap-2 min-w-max">
                {columns.map((col) => {
                  const active = col.estado === estadoActual;
                  return (
                    <button
                      key={col.estado}
                      type="button"
                      onClick={() => setSelectedEstado(col.estado)}
                      className={`shrink-0 rounded-full border px-4 py-2 text-xs transition ${
                        active
                          ? `border-white/20 bg-white/10 text-white`
                          : "border-white/10 bg-black/20 text-white/70 hover:text-white"
                      }`}
                    >
                      <span className={`inline-block h-2 w-2 rounded-full mr-2 align-middle ${accentClass} ${active ? "opacity-90" : "opacity-60"}`} />
                      <span className="font-semibold">{col.estado}</span>
                      <span className="ml-2 text-white/60">{col.items.length}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 rounded-[2rem] border border-white/10 bg-white/5 shadow-soft">
              <div className="px-5 pt-5 pb-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`h-2.5 w-2.5 rounded-full ${accentClass}`} />
                    <h4 className="text-sm font-semibold tracking-tight">{estadoActual}</h4>
                  </div>
                  <span className="text-xs text-white/50">{colActual?.items.length ?? 0}</span>
                </div>
              </div>
              <div className="px-4 pb-5">
                <div className="max-h-[min(65dvh,560px)] min-h-[240px] overflow-y-auto pr-1 space-y-4">
                  {colActual?.items.map((t) => (
                    <TaskCard key={t.id} task={t} accentClass={accentClass} disableMotion={disableMotion} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="hidden md:block mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
              {columns.map((col) => (
                <div
                  key={col.estado}
                  className="rounded-[2rem] border border-white/10 bg-white/5 shadow-soft flex flex-col"
                >
                  <div className="rounded-[2rem] bg-gradient-to-b from-black/40 to-transparent backdrop-blur px-5 pt-5 pb-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`h-2.5 w-2.5 rounded-full ${accentClass}`} />
                        <h3 className="text-sm font-semibold tracking-tight">{col.estado}</h3>
                      </div>
                      <span className="text-xs text-white/50">{col.items.length}</span>
                    </div>
                  </div>

                  <div className="px-4 pb-5">
                    <div className="max-h-[calc(100vh-320px)] overflow-y-auto pr-1 space-y-4">
                      {col.items.map((t) => (
                        <TaskCard key={t.id} task={t} accentClass={accentClass} disableMotion={disableMotion} />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tagPickerOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setTagPickerOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 sm:inset-0 sm:flex sm:items-center sm:justify-center p-4">
            <div className="w-full sm:max-w-2xl rounded-[2rem] border border-white/10 bg-black/70 backdrop-blur-xl shadow-glow">
              <div className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">Tags</div>
                    <div className="mt-1 text-xs text-white/55">
                      Toca un tag para incluir (+) · vuelve a tocar para excluir (−) · una vez más para quitar.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTagPickerOpen(false)}
                    className="rounded-full border border-white/10 bg-black/30 px-3 py-2 text-xs text-white/70 hover:text-white hover:border-white/20 transition"
                  >
                    Cerrar
                  </button>
                </div>

                <div className="mt-4 flex flex-col sm:flex-row gap-3">
                  <input
                    value={tagSearch}
                    onChange={(e) => setTagSearch(e.target.value)}
                    placeholder="Buscar tag…"
                    className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none focus:border-white/20"
                  />

                  <button
                    type="button"
                    onClick={() => { setOnlyNoTags(false); setSelectedTags([]); setExcludedTags([]); setTagSearch(""); }}
                    className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white/80 hover:text-white hover:border-white/20 transition"
                  >
                    Limpiar
                  </button>
                </div>

                <div className="mt-4 max-h-[min(60vh,520px)] overflow-y-auto pr-1">
                  <div className="flex flex-wrap gap-2">
                    {visibleTags.map((t) => {
                      const on = selectedTags.includes(t);
                      const off = excludedTags.includes(t);
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => {
                            setOnlyNoTags(false);
                            const next = cycleTag(selectedTags, excludedTags, t);
                            setSelectedTags(next.include);
                            setExcludedTags(next.exclude);
                          }}
                          className={`rounded-full border px-3 py-1 text-xs transition ${
                            on
                              ? `border-white/20 bg-white/10 text-white`
                              : off
                                ? "border-red-500/30 bg-red-500/10 text-red-100"
                                : "border-white/10 bg-black/20 text-white/70 hover:text-white"
                          }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 px-1 pb-1">
                  <div className="text-xs text-white/50">
                    Incluidos: {selectedTags.length} · Excluidos: {excludedTags.length}
                  </div>
                  <button
                    type="button"
                    onClick={() => setTagPickerOpen(false)}
                    className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-black"
                  >
                    Aplicar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
