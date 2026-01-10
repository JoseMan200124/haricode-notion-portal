"use client";

import { useMemo, useRef, useState } from "react";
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
  if (has("revisión") || has("revision") || has("review") || has("qa") || has("testing") || has("prueba")) return 50;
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

function smallCount(n: number) {
  if (n < 100) return String(n);
  if (n < 1000) return `${Math.floor(n / 10) * 10}+`;
  return `${Math.floor(n / 100) / 10}k+`;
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

  const columnRefs = useRef<Record<string, HTMLDivElement | null>>({});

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

  const disableMotion = tasks.length > 60;

  const visibleTags = useMemo(() => {
    const s = tagSearch.trim().toLowerCase();
    if (!s) return allTags;
    return allTags.filter((t) => t.toLowerCase().includes(s));
  }, [allTags, tagSearch]);

  const filtersActive =
    q.trim().length > 0 ||
    onlyNoTags ||
    selectedTags.length > 0 ||
    excludedTags.length > 0 ||
    tagMode !== "any";

  const boardLayout: "single" | "pair" | "kanban" =
    columns.length <= 1 ? "single" : columns.length === 2 ? "pair" : "kanban";

  const bodyHeightClass = "h-[min(72dvh,760px)]";

  const scrollToEstado = (estado: string) => {
    const el = columnRefs.current[estado];
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  };

  return (
    <div className="mt-6">
      <div className="rounded-[2rem] border border-white/10 bg-white/5 shadow-soft backdrop-blur-sm overflow-hidden">
        <div className="p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center w-full lg:w-auto">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar…"
                className="w-full sm:w-[360px] rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none focus:border-white/20 focus:bg-black/25 transition"
              />

              <button
                type="button"
                onClick={() => setTagPickerOpen(true)}
                className="w-full sm:w-auto rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/80 hover:text-white hover:border-white/20 transition flex items-center justify-between gap-3"
              >
                <span className="font-semibold">Tags</span>
                <span className="text-xs text-white/55">
                  {onlyNoTags
                    ? "Sin tags"
                    : selectedTags.length || excludedTags.length
                      ? `+${selectedTags.length} · −${excludedTags.length}`
                      : allTags.length
                        ? `${allTags.length}`
                        : "0"}
                </span>
              </button>

              <select
                value={tagMode}
                onChange={(e) => setTagMode(e.target.value as any)}
                className="w-full sm:w-[220px] rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-white/20 transition"
              >
                <option value="any" className="bg-black">
                  Cualquier tag
                </option>
                <option value="all" className="bg-black">
                  Todos los tags
                </option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setOnlyNoTags((v) => {
                    const next = !v;
                    if (next) {
                      setSelectedTags([]);
                      setExcludedTags([]);
                    }
                    return next;
                  });
                }}
                className={`w-full sm:w-auto rounded-2xl border px-4 py-3 text-sm transition ${
                  onlyNoTags
                    ? "border-white/20 bg-white/10 text-white"
                    : "border-white/10 bg-black/20 text-white/80 hover:text-white hover:border-white/20"
                }`}
              >
                Sin tags
              </button>
            </div>

            <div className="flex items-center justify-between lg:justify-end gap-3">
              <div className="text-xs text-white/50">
                {filtered.length} / {tasks.length} tareas
              </div>
              {filtersActive ? (
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    setOnlyNoTags(false);
                    setSelectedTags([]);
                    setExcludedTags([]);
                    setTagMode("any");
                    setTagSearch("");
                  }}
                  className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/80 hover:text-white hover:border-white/20 transition"
                >
                  Limpiar
                </button>
              ) : null}
            </div>
          </div>

          {(selectedTags.length > 0 || excludedTags.length > 0 || onlyNoTags || q.trim()) && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {q.trim() && (
                <span className="rounded-full border border-white/15 bg-black/20 px-3 py-1 text-xs text-white/80">
                  Búsqueda: <span className="font-semibold">{q.trim()}</span>
                </span>
              )}

              {onlyNoTags && (
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-white">
                  Solo sin tags
                </span>
              )}

              {selectedTags.map((t) => (
                <button
                  key={`in-${t}`}
                  type="button"
                  onClick={() => setSelectedTags((prev) => prev.filter((x) => x !== t))}
                  className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-white hover:border-white/25 transition"
                >
                  + {t}
                </button>
              ))}

              {excludedTags.map((t) => (
                <button
                  key={`ex-${t}`}
                  type="button"
                  onClick={() => setExcludedTags((prev) => prev.filter((x) => x !== t))}
                  className="rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs text-red-100 hover:border-red-500/50 transition"
                >
                  − {t}
                </button>
              ))}
            </div>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="border-t border-white/10 p-10 text-center">
            <div className={`mx-auto h-1 w-16 rounded-full ${accentClass}`} />
            <h3 className="mt-5 text-lg font-semibold">Sin resultados</h3>
            <p className="mt-2 text-sm text-white/70">Prueba ajustando tu búsqueda o filtros.</p>
          </div>
        ) : (
          <div className="border-t border-white/10">
            {columns.length > 1 && (
              <div className="px-4 sm:px-5 py-3 bg-black/15">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs text-white/55">Etapas</div>
                  <div className="text-xs text-white/45">{smallCount(filtered.length)} tarea(s)</div>
                </div>

                <div className="mt-3 -mx-1 overflow-x-auto no-scrollbar">
                  <div className="flex gap-2 min-w-max px-1">
                    {columns.map((col) => {
                      const active = col.estado === estadoActual;
                      return (
                        <button
                          key={col.estado}
                          type="button"
                          onClick={() => {
                            setSelectedEstado(col.estado);
                            scrollToEstado(col.estado);
                          }}
                          className={`shrink-0 rounded-full border px-4 py-2 text-xs transition ${
                            active
                              ? "border-white/20 bg-white/10 text-white"
                              : "border-white/10 bg-black/20 text-white/70 hover:text-white"
                          }`}
                        >
                          <span className={`inline-block h-2 w-2 rounded-full mr-2 align-middle ${accentClass} ${active ? "opacity-90" : "opacity-60"}`} />
                          <span className="font-semibold">{col.estado}</span>
                          <span className="ml-2 text-white/60">{smallCount(col.items.length)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            <div className="p-4 sm:p-5">
              {boardLayout === "single" ? (
                <div
                  ref={(el) => {
                    columnRefs.current[estadoActual || "single"] = el;
                  }}
                  className="rounded-[2rem] border border-white/10 bg-black/15 backdrop-blur overflow-hidden"
                >
                  <div className="px-5 pt-5 pb-4 bg-gradient-to-b from-black/35 to-transparent">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`h-2.5 w-2.5 rounded-full ${accentClass}`} />
                        <h3 className="text-sm font-semibold tracking-tight">{estadoActual}</h3>
                      </div>
                      <span className="text-xs text-white/50">{filtered.length}</span>
                    </div>
                  </div>

                  <div className={`px-4 pb-5 ${bodyHeightClass} overflow-y-auto pr-1`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filtered.map((t) => (
                        <TaskCard key={t.id} task={t} accentClass={accentClass} disableMotion={disableMotion} />
                      ))}
                    </div>
                  </div>
                </div>
              ) : boardLayout === "pair" ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {columns.map((col) => (
                    <div
                      key={col.estado}
                      ref={(el) => {
                        columnRefs.current[col.estado] = el;
                      }}
                      className="rounded-[2rem] border border-white/10 bg-black/15 backdrop-blur overflow-hidden flex flex-col"
                    >
                      <div className="px-5 pt-5 pb-4 bg-gradient-to-b from-black/35 to-transparent">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className={`h-2.5 w-2.5 rounded-full ${accentClass}`} />
                            <h3 className="text-sm font-semibold tracking-tight">{col.estado}</h3>
                          </div>
                          <span className="text-xs text-white/50">{col.items.length}</span>
                        </div>
                      </div>

                      <div className={`px-4 pb-5 ${bodyHeightClass} overflow-y-auto pr-1 space-y-4`}>
                        {col.items.map((t) => (
                          <TaskCard key={t.id} task={t} accentClass={accentClass} disableMotion={disableMotion} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="-mx-4 sm:-mx-5 px-4 sm:px-5 overflow-x-auto no-scrollbar pb-2">
                  <div className="flex gap-5 w-max pr-4">
                    {columns.map((col) => (
                      <div
                        key={col.estado}
                        ref={(el) => {
                          columnRefs.current[col.estado] = el;
                        }}
                        className="w-[340px] sm:w-[380px] shrink-0 rounded-[2rem] border border-white/10 bg-black/15 backdrop-blur overflow-hidden flex flex-col"
                      >
                        <div className="px-5 pt-5 pb-4 bg-gradient-to-b from-black/35 to-transparent">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className={`h-2.5 w-2.5 rounded-full ${accentClass}`} />
                              <h3 className="text-sm font-semibold tracking-tight">{col.estado}</h3>
                            </div>
                            <span className="text-xs text-white/50">{smallCount(col.items.length)}</span>
                          </div>
                        </div>

                        <div className={`px-4 pb-5 ${bodyHeightClass} overflow-y-auto pr-1 space-y-4`}>
                          {col.items.map((t) => (
                            <TaskCard key={t.id} task={t} accentClass={accentClass} disableMotion={disableMotion} />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {tagPickerOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setTagPickerOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 sm:inset-0 sm:flex sm:items-center sm:justify-center p-4">
            <div className="w-full sm:max-w-2xl rounded-[2rem] border border-white/10 bg-black/70 backdrop-blur-xl shadow-soft">
              <div className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">Filtrar por tags</div>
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

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={tagSearch}
                    onChange={(e) => setTagSearch(e.target.value)}
                    placeholder="Buscar tag…"
                    className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none focus:border-white/20"
                  />

                  <div className="flex gap-2">
                    <select
                      value={tagMode}
                      onChange={(e) => setTagMode(e.target.value as any)}
                      className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-white/20 transition"
                    >
                      <option value="any" className="bg-black">
                        Cualquier tag
                      </option>
                      <option value="all" className="bg-black">
                        Todos los tags
                      </option>
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        setOnlyNoTags((v) => {
                          const next = !v;
                          if (next) {
                            setSelectedTags([]);
                            setExcludedTags([]);
                          }
                          return next;
                        });
                      }}
                      className={`shrink-0 rounded-2xl border px-4 py-3 text-sm transition ${
                        onlyNoTags
                          ? "border-white/20 bg-white/10 text-white"
                          : "border-white/10 bg-black/30 text-white/80 hover:text-white hover:border-white/20"
                      }`}
                    >
                      Sin tags
                    </button>
                  </div>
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
                              ? "border-white/20 bg-white/10 text-white"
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

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOnlyNoTags(false);
                        setSelectedTags([]);
                        setExcludedTags([]);
                        setTagSearch("");
                        setTagMode("any");
                      }}
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-2 text-sm text-white/80 hover:text-white hover:border-white/20 transition"
                    >
                      Limpiar
                    </button>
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
        </div>
      )}
    </div>
  );
}
