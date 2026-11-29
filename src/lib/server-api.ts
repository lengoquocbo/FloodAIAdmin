import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "./policy";
import type { User } from "./contracts";
export function backendUrl(path: string) {
  const base = new URL(process.env.FLOODAI_API_URL || "http://localhost:5289");
  if (
    !["http:", "https:"].includes(base.protocol) ||
    base.username ||
    base.password ||
    (base.pathname !== "/" && base.pathname !== "")
  )
    throw new Error("Invalid FLOODAI_API_URL");
  return new URL("/api/v1/" + path, base);
}
export async function upstream(
  path: string,
  token?: string,
  init: RequestInit = {},
) {
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", "Bearer " + token);
  return fetch(backendUrl(path), {
    ...init,
    headers,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
}
export async function sessionUser(): Promise<{
  token: string;
  user: User;
} | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const response = await upstream("me", token);
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error("Backend unavailable");
  const user = (await response.json()) as User;
  if (user.role !== "ADMIN" || user.status !== "ACTIVE") return null;
  return { token, user };
}
