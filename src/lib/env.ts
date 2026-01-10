import { z } from "zod";

const serverSchema = z.object({
  NOTION_TOKEN: z.string().min(10),
  HARICODE_LINK_SALT: z.string().min(10)
});

export function getServerEnv() {
  const parsed = serverSchema.safeParse({
    NOTION_TOKEN: process.env.NOTION_TOKEN,
    HARICODE_LINK_SALT: process.env.HARICODE_LINK_SALT
  });

  if (!parsed.success) {
    throw new Error("Missing/invalid env vars: " + parsed.error.message);
  }
  return parsed.data;
}
