"use client";

import type { ProjectLink } from "@/lib/types";
import { AdminProjectCard } from "@/components/AdminProjectCard";

export function AdminProjectGrid({ projects }: { projects: ProjectLink[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p) => (
        <AdminProjectCard key={p.databaseId} project={p} />
      ))}
    </div>
  );
}
