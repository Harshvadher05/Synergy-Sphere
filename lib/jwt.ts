import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET!;
const COOKIE = "ss_session";

export type SessionPayload = { userId: string };

export function signSession(payload: SessionPayload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}
export function verifySession(token?: string): SessionPayload | null {
  try { return token ? (jwt.verify(token, JWT_SECRET) as SessionPayload) : null; }
  catch { return null; }
}
export const cookieName = COOKIE;