"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { TaskItem } from "@/lib/types";

export function TaskCard({
  task,
  accentClass,
  disableMotion,
}: {
  task: TaskItem;
  accentClass: string;
  disableMotion?: boolean;
}) {
  const reduced = useReducedMotion();
  const noMotion = !!disableMotion || !!reduced;

  const Card: any = noMotion ? "div" : motion.div;

  return (
    <Card
      {...(noMotion
        ? {}
        : {
            initial: { opacity: 0, y: 10 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.28, ease: "easeOut" },
          })}
      className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-5 shadow-soft transition hover:border-white/15 hover:bg-white/7"
    >
      <div className={`absolute inset-x-0 top-0 h-[2px] ${accentClass} opacity-80`} />

      <div className="flex items-start justify-between gap-4">
        <h3 className="text-[15px] font-semibold leading-snug tracking-tight">
          {task.title}
        </h3>
      </div>

      {task.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {task.tags.map((t) => (
            <span
              key={t}
              className="rounded-full border border-white/15 bg-black/20 px-3 py-1 text-xs text-white/75"
            >
              {t}
            </span>
          ))}
        </div>
      )}

      {task.description && (
        <p className="mt-4 text-sm text-white/70 leading-relaxed line-clamp-4">{task.description}</p>
      )}

      {task.lastEditedTime && (
        <div className="mt-5 text-[11px] text-white/40">
          Última edición: {new Date(task.lastEditedTime).toLocaleString("es-GT")}
        </div>
      )}
    </Card>
  );
}
