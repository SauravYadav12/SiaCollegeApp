import { connection } from "next/server";
import type { ZodType } from "zod";
import { getSession } from "./auth";
import { connectDb } from "./db";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const fail = (message: string, status = 400) => Response.json({ error: message }, { status });

export async function parseBody<T>(request: Request, schema: ZodType<T>) {
  const body = await request.json().catch(() => null);
  const result = schema.safeParse(body);
  if (!result.success) throw new HttpError(422, result.error.issues[0]?.message ?? "Invalid input");
  return result.data;
}

type Handler<C> = (request: Request, context: C) => Promise<Response>;

function wrap<C>(handler: Handler<C>, admin: boolean): Handler<C> {
  return async (request, context) => {
    await connection();
    try {
      if (admin && !(await getSession())) throw new HttpError(401, "Unauthorized");
      const start = performance.now();
      await connectDb();
      const db = performance.now() - start;
      const response = await handler(request, context);
      response.headers.append("Server-Timing", `db;dur=${Math.round(db)}, app;dur=${Math.round(performance.now() - start - db)}`);
      return response;
    } catch (error) {
      if (error instanceof HttpError) return fail(error.message, error.status);
      if ((error as { code?: number }).code === 11000) return fail("A record with these details already exists", 409);
      console.error(error);
      return fail("Something went wrong", 500);
    }
  };
}

export const publicRoute = <C>(handler: Handler<C>) => wrap(handler, false);
export const adminRoute = <C>(handler: Handler<C>) => wrap(handler, true);
