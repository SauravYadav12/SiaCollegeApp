import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "sia_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export interface AdminSession {
  id: string;
  email: string;
  name: string;
}

const key = () => new TextEncoder().encode(process.env.AUTH_SECRET);

export const signSession = (session: AdminSession) =>
  new SignJWT({ email: session.email, name: session.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(key());

export async function verifySession(token?: string): Promise<AdminSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return { id: payload.sub ?? "", email: String(payload.email), name: String(payload.name) };
  } catch {
    return null;
  }
}
