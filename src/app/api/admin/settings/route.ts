import { adminRoute, parseBody } from "@/lib/http";
import { getSettings, updateSettings } from "@/lib/settings";
import { settingsSchema } from "@/lib/validation";

export const GET = adminRoute(async () => Response.json(await getSettings()));

export const PATCH = adminRoute(async (request) => Response.json(await updateSettings(await parseBody(request, settingsSchema))));
