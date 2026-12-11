import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { authenticate, createSession, destroyToken, userFromToken } from "./accounts";

const cookieName = "cl_session";

export { cookieName as sessionCookie };

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  };
}

export async function currentUser() {
  await connection();
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const user = userFromToken(token);
  return user ? { id: user.id, email: user.email, name: user.name } : null;
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/staff/sign-in");
  return user;
}

export async function signInWithPassword(email: string, password: string) {
  const user = await authenticate(email, password);
  if (!user) return null;
  const token = createSession(user.id);
  (await cookies()).set(cookieName, token, cookieOptions());
  return { id: user.id, email: user.email, name: user.name };
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) destroyToken(token);
  jar.delete(cookieName);
}

export function safeNext(value: string) {
  if (value.startsWith("/app") || value.startsWith("/staff/queue")) return value;
  return "/app/projects";
}
