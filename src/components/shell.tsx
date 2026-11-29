"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Droplets,
  ListChecks,
  Flag,
  Users,
  Network,
  Database,
  BrainCircuit,
  ScrollText,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { useAdmin } from "./auth";
import { request } from "@/lib/client-api";
import { Notice } from "./ui";
const navigation = [
  ["moderation", "Kiểm duyệt", ListChecks],
  ["reports", "Báo cáo vi phạm", Flag],
  ["users", "Người dùng", Users],
  ["catalog", "Danh mục", Network],
  ["sources", "Nguồn dữ liệu", Database],
  ["models", "Dự báo GloFAS", BrainCircuit],
  ["history", "Nhật ký", ScrollText],
] as const;
export function Shell({ children }: { children: React.ReactNode }) {
  const user = useAdmin(),
    pathname = usePathname(),
    router = useRouter();
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const sidebar = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const aside = sidebar.current;
    const getControls = () =>
      Array.from(
        aside?.querySelectorAll<HTMLElement>(
          "a[href],button:not([disabled])",
        ) || [],
      ).filter((el) => el.getClientRects().length > 0);
    getControls()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        document.querySelector<HTMLButtonElement>(".menu-toggle")?.focus();
      }
      if (event.key === "Tab") {
        const controls = getControls(),
          first = controls[0],
          last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        }
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);
  const title =
    navigation.find(([slug]) => pathname.startsWith("/" + slug))?.[1] ||
    "Quản trị";
  async function logout() {
    setBusy(true);
    setError("");
    try {
      await request("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const initials = user.displayName
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((x) => x[0])
    .join("")
    .toUpperCase();
  const appUrl = process.env.NEXT_PUBLIC_FLOODAI_APP_URL;
  return (
    <div className="app-shell">
      <a className="skip" href="#main-content">
        Đến nội dung chính
      </a>
      {open && (
        <button
          className="drawer-backdrop"
          aria-label="Đóng điều hướng"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        ref={sidebar}
        className={"sidebar " + (open ? "open" : "")}
        aria-label="Điều hướng quản trị"
      >
        <Link
          href="/moderation"
          className="brand"
          onClick={() => setOpen(false)}
        >
          <span className="brand-mark">
            <Droplets size={25} />
          </span>
          <span>
            <strong>FloodAI</strong>
            <small>Quản trị</small>
          </span>
        </Link>
        <button
          className="drawer-close"
          onClick={() => setOpen(false)}
          aria-label="Đóng menu"
        >
          <X />
        </button>
        <nav>
          {navigation.map(([slug, label, Icon]) => (
            <Link
              key={slug}
              href={"/" + slug}
              aria-current={
                pathname.startsWith("/" + slug) ? "page" : undefined
              }
              onClick={() => setOpen(false)}
            >
              <Icon size={19} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {appUrl && /^https?:\/\//.test(appUrl) ? (
            <a
              className="app-link"
              href={appUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={17} />
              Mở ứng dụng
            </a>
          ) : (
            <span className="muted small">Ứng dụng di động FloodAI</span>
          )}
          <div className="account">
            <span className="avatar">{initials}</span>
            <span>
              <strong>{user.displayName}</strong>
              <small>Quản trị viên</small>
            </span>
          </div>
          <button className="logout" disabled={busy} onClick={logout}>
            <LogOut size={17} />
            {busy ? "Đang đăng xuất…" : "Đăng xuất"}
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="actions">
            <button
              className="menu-toggle"
              aria-label="Mở điều hướng"
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              <Menu />
            </button>
            <strong>{title}</strong>
          </div>
          <div className="account">
            <span className="avatar">{initials}</span>
            <span>
              {user.displayName}
              <small>Quản trị viên</small>
            </span>
          </div>
        </header>
        <main id="main-content" className="main-content">
          {error && <Notice tone="error">{error}</Notice>}
          {children}
        </main>
      </div>
    </div>
  );
}
