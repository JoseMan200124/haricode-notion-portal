import { Client } from "@notionhq/client";
import type { ProjectLink, TaskItem } from "@/lib/types";
import { extractClientName, makeKey, makeRouteKey, slugify } from "@/lib/project";
import { getServerEnv } from "@/lib/env";

function getNotionClient() {
  const env = getServerEnv();
  return new Client({ auth: env.NOTION_TOKEN });
}

function plainTextFromRichText(rt: any[] | undefined): string {
  if (!rt || !Array.isArray(rt)) return "";
  return rt.map((x) => x?.plain_text ?? "").join("").trim();
}

function normalizeKey(s: string): string {
  return (s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function pickProp(props: Record<string, any>, candidates: string[]): any | undefined {
  const entries = Object.entries(props || {});
  const normCandidates = candidates.map(normalizeKey);

  const exact = new Map<string, any>();
  for (const [k, v] of entries) exact.set(normalizeKey(k), v);
  for (const c of normCandidates) {
    const v = exact.get(c);
    if (v) return v;
  }

  for (const [k, v] of entries) {
    const nk = normalizeKey(k);
    if (!nk) continue;
    for (const c of normCandidates) {
      if (nk.includes(c)) return v;
    }
  }
  return undefined;
}

function getPropertyText(prop: any): string {
  if (!prop || typeof prop !== "object") return "";

  switch (prop.type) {
    case "title":
      return plainTextFromRichText(prop.title);
    case "rich_text":
      return plainTextFromRichText(prop.rich_text);
    case "select":
      return prop.select?.name ?? "";
    case "multi_select":
      return (prop.multi_select ?? []).map((x: any) => x?.name).filter(Boolean).join(", ");
    case "status":
      return prop.status?.name ?? "";
    case "number":
      return typeof prop.number === "number" ? String(prop.number) : "";
    case "checkbox":
      return prop.checkbox ? "true" : "false";
    case "formula":
      if (!prop.formula) return "";
      if (prop.formula.type === "string") return prop.formula.string ?? "";
      if (prop.formula.type === "number") return typeof prop.formula.number === "number" ? String(prop.formula.number) : "";
      if (prop.formula.type === "boolean") return prop.formula.boolean ? "true" : "false";
      return "";
    default:
      return "";
  }
}

function yesNoFromProp(prop: any): boolean | null {
  if (!prop || typeof prop !== "object") return null;

  if (prop.type === "checkbox") return !!prop.checkbox;
  if (prop.type === "formula" && prop.formula?.type === "boolean") return !!prop.formula.boolean;

  const raw = getPropertyText(prop);
  const n = (raw || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

  if (!n) return null;

  const yes = new Set(["si", "sí", "yes", "true", "1", "y", "mostrar", "visible", "ok", "activo"]);
  const no = new Set(["no", "false", "0", "n", "ocultar", "invisible", "inactivo"]);

  if (yes.has(n)) return true;
  if (no.has(n)) return false;

  if (n.includes("si")) return true;
  if (n.includes("no")) return false;

  return null;
}

function getPropertyTags(prop: any): string[] {
  if (!prop || typeof prop !== "object") return [];

  switch (prop.type) {
    case "multi_select":
      return (prop.multi_select ?? []).map((x: any) => x?.name).filter(Boolean);
    case "select":
      return prop.select?.name ? [prop.select.name] : [];
    case "checkbox":
      return prop.checkbox ? ["Aplica a horas"] : [];
    case "number":
      return typeof prop.number === "number" ? [`${prop.number}h`] : [];
    case "rich_text": {
      const t = plainTextFromRichText(prop.rich_text);
      return t ? [t] : [];
    }
    default:
      return [];
  }
}

export async function listProjectDatabases(): Promise<ProjectLink[]> {
  const env = getServerEnv();
  const notion = getNotionClient();

  const results: any[] = [];
  let cursor: string | undefined = undefined;

  // IMPORTANT:
  // We don't rely on Notion "query" matching, we fetch all databases the integration can see,
  // then filter by title prefix "Proyecto -".
  do {
    const resp = await notion.search({
      filter: { property: "object", value: "database" },
      start_cursor: cursor,
      page_size: 100
    });

    results.push(...(resp.results ?? []));
    cursor = resp.has_more ? (resp.next_cursor ?? undefined) : undefined;
  } while (cursor);

  const projects = results
    .filter((db: any) => db?.object === "database")
    .map((db: any) => {
      const databaseTitle = plainTextFromRichText(db.title);
      if (!/^Proyecto\s*-\s*/i.test(databaseTitle)) return null;

      const clientName = extractClientName(databaseTitle);
      const slug = slugify(clientName);
      const key = makeKey(db.id, env.HARICODE_LINK_SALT, 10);
      const routeKey = makeRouteKey(slug, key);

      const item: ProjectLink = {
        databaseId: db.id,
        databaseTitle,
        clientName,
        slug,
        routeKey
      };
      return item;
    })
    .filter(Boolean) as ProjectLink[];

  projects.sort((a, b) => a.clientName.localeCompare(b.clientName, "es"));

  if (projects.length === 0) {
    console.warn(
      "No Project databases found. Ensure each 'Proyecto - …' database is shared with your Notion integration (Share → Invite)."
    );
  }

  return projects;
}

export async function listTasksForDatabase(databaseId: string): Promise<TaskItem[]> {
  const notion = getNotionClient();

  const tasks: TaskItem[] = [];
  let cursor: string | undefined = undefined;

  do {
    const resp = await notion.databases.query({
      database_id: databaseId,
      start_cursor: cursor,
      page_size: 100,
      sorts: [{ timestamp: "last_edited_time", direction: "descending" }]
    });

    for (const page of resp.results as any[]) {
      const props = page.properties ?? {};

      const mostrarProp = pickProp(props, [
        "Mostrar Cliente",
        "Mostrar al cliente",
        "Mostrar a cliente",
        "Visible Cliente",
        "Visible al cliente",
      ]);
      if (mostrarProp) {
        const v = yesNoFromProp(mostrarProp);
        if (v !== true) continue;
      }

      const titleProp = pickProp(props, ["Título Cliente", "Titulo Cliente", "Titulo", "Título", "Title"]);
      const descProp = pickProp(props, ["Descripción cliente", "Descripcion cliente", "Descripción", "Descripcion", "Description"]);
      const estadoProp = pickProp(props, ["Estado", "Status", "Etapa", "Fase"]);

      const title = getPropertyText(titleProp) || "(Sin título)";
      const description = getPropertyText(descProp) || "";
      const estado = getPropertyText(estadoProp) || "Sin estado";

      const tagsSet = new Set<string>();
      const aplicaProp = pickProp(props, ["Aplica a horas", "Aplica a Horas", "AplicaHoras"]);
      const tagsProp = pickProp(props, ["Tags", "Tag", "Etiquetas", "Etiqueta"]);
      for (const p of [aplicaProp, tagsProp]) {
        if (!p) continue;
        getPropertyTags(p).forEach((x) => tagsSet.add(x));
      }
      const tags = Array.from(tagsSet);

      tasks.push({
        id: page.id,
        title,
        description,
        tags,
        estado,
        lastEditedTime: page.last_edited_time
      });
    }

    cursor = resp.has_more ? (resp.next_cursor ?? undefined) : undefined;
  } while (cursor);

  return tasks;
}
