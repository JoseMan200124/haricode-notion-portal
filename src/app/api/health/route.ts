import { NextResponse } from "next/server";
import { listProjectDatabases } from "@/lib/notion";

export async function GET() {
  const projects = await listProjectDatabases();
  return NextResponse.json({ ok: true, projectsCount: projects.length });
}
