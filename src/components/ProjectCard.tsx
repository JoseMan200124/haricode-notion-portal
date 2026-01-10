"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { ProjectLink } from "@/lib/types";
import { isTransportesLuvan } from "@/lib/project";

export function ProjectCard({ project }: { project: ProjectLink }) {
  const isLuvan = isTransportesLuvan(project.slug);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 shadow-soft"
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500">
        <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[rgb(var(--accent2))]/20 blur-3xl" />
        <div className="absolute -right-24 -bottom-24 h-64 w-64 rounded-full bg-[rgb(var(--accent))]/20 blur-3xl" />
      </div>

      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="text-xs text-white/60">Proyecto</div>
          <div className="mt-1 text-xl font-semibold tracking-tight">{project.clientName}</div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/15 bg-black/20 px-3 py-1 text-xs text-white/70">
              Notion Sync
            </span>
            {isLuvan && (
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-white">
                Acento Luvan: <span className="text-[rgb(26,159,79)]">verde</span>
              </span>
            )}
          </div>

          <p className="mt-4 text-sm text-white/70 leading-relaxed">
            Tablero privado para seguimiento de tareas y solicitudes del cliente.
          </p>
        </div>

        <div className="h-12 w-12 rounded-2xl border border-white/10 bg-black/20 grid place-items-center">
          <div className={`h-3 w-3 rounded-full ${isLuvan ? "bg-[rgb(26,159,79)]" : "bg-[rgb(var(--accent))]"}`} />
        </div>
      </div>

      <div className="relative mt-6 flex items-center justify-between">
        <div className="text-xs text-white/45">URL privada anti-guessing</div>
        <Link
          href={`/${project.routeKey}`}
          className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15 transition"
        >
          Abrir tablero →
        </Link>
      </div>
    </motion.div>
  );
}
