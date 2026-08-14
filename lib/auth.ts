import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { redirect } from "next/navigation";

export type Session = { userId: string; name: string; email: string; role: "parent" | "admin" };
const key = new TextEncoder().encode(process.env.AUTH_SECRET || "development-only-secret-change-me");

export async function createSession(payload: Session) {
  const token = await new SignJWT(payload).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(key);
  const jar = await cookies();
  jar.set("adels_session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get("adels_session")?.value;
  if (!token) return null;
  try { return (await jwtVerify(token, key)).payload as unknown as Session; } catch { return null; }
}

export async function requireUser(role?: "parent" | "admin") {
  const session = await getSession();
  if (!session) redirect("/login");
  if (role && session.role !== role) redirect(session.role === "admin" ? "/admin" : "/dashboard");
  return session;
}
