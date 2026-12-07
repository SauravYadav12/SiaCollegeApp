import { getSession } from "@/lib/auth";
import { fail } from "@/lib/http";

export async function GET() {
  const session = await getSession();
  return session ? Response.json(session) : fail("Unauthorized", 401);
}
