"use client";

import type { ProjectLink } from "@/lib/types";
import { ProjectCard } from "@/components/ProjectCard";

export function ProjectGrid({ projects }: { projects: ProjectLink[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p) => (
        <ProjectCard key={p.databaseId} project={p} />
      ))}
    </div>
  );
}
