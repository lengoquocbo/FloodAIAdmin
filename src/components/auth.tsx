"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { request } from "@/lib/client-api";
import type { User } from "@/lib/contracts";
import { Notice } from "./ui";
const AuthContext = createContext<User | null>(null);
export const useAdmin = () => useContext(AuthContext)!;
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null),
    [error, setError] = useState("");
  const router = useRouter(),
    pathname = usePathname();
  useEffect(() => {
    let active = true;
    request<{ user: User }>("/api/auth/me")
      .then((result) => {
        if (active) setUser(result.user);
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401 || error.status === 403)
          router.replace("/login");
        else setError(error.message);
      });
    return () => {
      active = false;
    };
  }, [router, pathname]);
  useEffect(() => {
    const expired = () => {
      setUser(null);
      router.replace("/login");
    };
    window.addEventListener("floodai-session-expired", expired);
    return () => window.removeEventListener("floodai-session-expired", expired);
  }, [router]);
  if (error)
    return (
      <main className="auth-wait">
        <Notice tone="error">{error}</Notice>
        <button onClick={() => window.location.reload()}>Thử lại</button>
      </main>
    );
  if (!user)
    return (
      <main className="auth-wait" role="status">
        Đang xác minh phiên quản trị…
      </main>
    );
  return <AuthContext value={user}>{children}</AuthContext>;
}
