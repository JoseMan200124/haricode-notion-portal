import { NextResponse } from "next/server";
import { listProjectDatabases, listTasksForDatabase } from "@/lib/notion";
import { parseRouteKey } from "@/lib/project";

export async function GET(_: Request, { params }: { params: { project: string } }) {
  const parsed = parseRouteKey(params.project, 10);
  if (!parsed) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const projects = await listProjectDatabases();
  const project = projects.find((p) => p.routeKey === params.project);
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const tasks = await listTasksForDatabase(project.databaseId);
  return NextResponse.json({ project, tasks });
}
