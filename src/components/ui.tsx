"use client";
import { AlertCircle, CheckCircle2, Inbox, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";
export function useResource<T>(path: string | null, version = 0) {
  const key = path + ":" + version;
  const [state, setState] = useState<{ key: string; data?: T; error?: Error }>({
    key: "",
  });
  useEffect(() => {
    if (path === null) return;
    let active = true;
    const controller = new AbortController();
    api<T>(path, { signal: controller.signal })
      .then((data) => {
        if (active) setState({ key, data });
      })
      .catch((error) => {
        if (active) setState({ key, error });
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [path, key]);
  return {
    data: state.key === key ? state.data : undefined,
    error: state.key === key ? state.error : undefined,
    loading: path !== null && state.key !== key,
  };
}
export function Notice({
  children,
  tone = "info",
}: {
  children: React.ReactNode;
  tone?: "info" | "error" | "success";
}) {
  return (
    <div
      className={"notice " + tone}
      role={tone === "error" ? "alert" : "status"}
    >
      {tone === "success" ? (
        <CheckCircle2 size={19} />
      ) : (
        <AlertCircle size={19} />
      )}
      <div>{children}</div>
    </div>
  );
}
export function ResourceState({
  loading,
  error,
  retry,
  empty,
}: {
  loading?: boolean;
  error?: Error;
  retry: () => void;
  empty?: string;
}) {
  if (loading)
    return (
      <div className="state" role="status">
        <RefreshCw className="spin" size={24} />
        <p>Đang tải dữ liệu…</p>
      </div>
    );
  if (error)
    return (
      <div className="state">
        <Notice tone="error">{error.message}</Notice>
        <button onClick={retry}>
          <RefreshCw size={16} />
          Thử lại
        </button>
      </div>
    );
  return (
    <div className="state">
      <Inbox size={32} />
      <h3>{empty || "Chưa có dữ liệu"}</h3>
      <p>Dữ liệu sẽ xuất hiện khi có bản ghi phù hợp.</p>
    </div>
  );
}
export function Badge({
  children,
  tone = "",
}: {
  children: React.ReactNode;
  tone?: string;
}) {
  return <span className={"badge " + tone}>{children}</span>;
}
export function Heading({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="breadcrumb">Quản trị / {title}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}
export function Pagination({
  page,
  hasNext,
  busy,
  onPage,
}: {
  page: number;
  hasNext: boolean;
  busy?: boolean;
  onPage: (page: number) => void;
}) {
  return (
    <div className="pagination">
      <span>Trang {page}</span>
      <div className="actions">
        <button disabled={busy || page === 1} onClick={() => onPage(page - 1)}>
          Trang trước
        </button>
        <button disabled={busy || !hasNext} onClick={() => onPage(page + 1)}>
          Trang sau
        </button>
      </div>
    </div>
  );
}
export function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}
