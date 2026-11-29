"use client";
import { useState } from "react";
import { api, label, time } from "@/lib/client-api";
import type { Page, User } from "@/lib/contracts";
import { Dialog } from "@/components/dialog";
import {
  Heading,
  Notice,
  Badge,
  Pagination,
  ResourceState,
  useResource,
} from "@/components/ui";

function UserDetail({
  id,
  onClose,
  onSaved,
}: {
  id: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [version, setVersion] = useState(0),
    [confirmed, setConfirmed] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const resource = useResource<User>("admin/users/" + id, version),
    user = resource.data;
  async function change() {
    if (!user || user.role !== "USER" || !confirmed || busy) return;
    setBusy(true);
    setError("");
    try {
      const latest = await api<User>("admin/users/" + id);
      if (latest.role !== user.role || latest.status !== user.status)
        throw new Error(
          "Trạng thái tài khoản đã thay đổi. Tải lại hồ sơ trước khi tiếp tục.",
        );
      await api<User>("admin/users/" + id + "/status", {
        method: "PATCH",
        body: JSON.stringify({ locked: user.status === "ACTIVE" }),
      });
      setConfirmed(false);
      setVersion((v) => v + 1);
      onSaved();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog title={"Hồ sơ tài khoản #" + id} busy={busy} onClose={onClose}>
      {resource.loading || resource.error || !user ? (
        <ResourceState
          loading={resource.loading}
          error={resource.error}
          retry={() => setVersion((v) => v + 1)}
        />
      ) : (
        <>
          <h3>{user.displayName}</h3>
          <dl>
            <dt>Email</dt>
            <dd>{user.email}</dd>
            <dt>Vai trò</dt>
            <dd>{label(user.role)}</dd>
            <dt>Trạng thái</dt>
            <dd>
              <Badge tone={user.status === "ACTIVE" ? "success" : "warning"}>
                {label(user.status)}
              </Badge>
            </dd>
            <dt>Ngày tạo</dt>
            <dd>{time(user.createdAt)}</dd>
          </dl>
          {error && <Notice tone="error">{error}</Notice>}
          {user.role === "USER" ? (
            <>
              <Notice>
                {user.status === "ACTIVE"
                  ? "Khóa tài khoản sẽ thu hồi các phiên đăng nhập hiện có và ngừng hiệu lực quyền kiểm duyệt khu vực."
                  : "Mở khóa cho phép tài khoản đăng nhập lại."}
              </Notice>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={confirmed}
                  disabled={busy}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                Tôi xác nhận {user.status === "ACTIVE" ? "khóa" : "mở khóa"} tài
                khoản này.
              </label>
              <div className="dialog-actions">
                <button
                  onClick={() => {
                    setConfirmed(false);
                    setError("");
                    setVersion((v) => v + 1);
                  }}
                  disabled={busy}
                >
                  Tải lại hồ sơ
                </button>
                <button
                  className="primary"
                  disabled={busy || !confirmed}
                  onClick={change}
                >
                  {busy
                    ? "Đang lưu…"
                    : user.status === "ACTIVE"
                      ? "Khóa tài khoản"
                      : "Mở khóa tài khoản"}
                </button>
              </div>
            </>
          ) : (
            <Notice>
              API khóa/mở khóa chỉ áp dụng cho tài khoản USER. Hồ sơ ADMIN được
              hiển thị để tra cứu.
            </Notice>
          )}
        </>
      )}
    </Dialog>
  );
}
export function Users() {
  const [search, setSearch] = useState(""),
    [role, setRole] = useState(""),
    [status, setStatus] = useState(""),
    [filter, setFilter] = useState(""),
    [page, setPage] = useState(1),
    [version, setVersion] = useState(0),
    [selected, setSelected] = useState<number | null>(null),
    [message, setMessage] = useState("");
  const resource = useResource<Page<User>>(
    "admin/users?page=" + page + "&pageSize=20" + filter,
    version,
  );
  return (
    <>
      <Heading
        title="Người dùng"
        description="Tra cứu tài khoản, xem hồ sơ và quản lý quyền truy cập"
      />
      <form
        className="filters"
        onSubmit={(e) => {
          e.preventDefault();
          const q = new URLSearchParams();
          if (search.trim()) q.set("search", search.trim());
          if (role) q.set("role", role);
          if (status) q.set("status", status);
          setPage(1);
          setFilter("&" + q);
          setMessage("");
        }}
      >
        <label className="grow">
          Tên hoặc email
          <input
            value={search}
            maxLength={254}
            placeholder="Nhập tên hoặc email…"
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <label>
          Vai trò
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">Tất cả</option>
            <option value="USER">Thành viên</option>
            <option value="ADMIN">Quản trị viên</option>
          </select>
        </label>
        <label>
          Trạng thái
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Tất cả</option>
            <option value="ACTIVE">Hoạt động</option>
            <option value="LOCKED">Đã khóa</option>
          </select>
        </label>
        <button>Áp dụng bộ lọc</button>
        <button
          type="button"
          disabled={resource.loading}
          onClick={() => setVersion((v) => v + 1)}
        >
          Tải lại
        </button>
      </form>
      {message && <Notice tone="success">{message}</Notice>}
      <section className="surface">
        {resource.loading || resource.error || !resource.data?.items.length ? (
          <ResourceState
            loading={resource.loading}
            error={resource.error}
            retry={() => setVersion((v) => v + 1)}
            empty="Không có tài khoản phù hợp"
          />
        ) : (
          <div className="table-wrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th>Tài khoản</th>
                  <th>Email</th>
                  <th>Vai trò</th>
                  <th>Trạng thái</th>
                  <th>Ngày tạo</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {resource.data.items.map((user) => (
                  <tr key={user.id}>
                    <td data-label="Tài khoản">
                      {user.displayName}
                      <small>#{user.id}</small>
                    </td>
                    <td data-label="Email">{user.email}</td>
                    <td data-label="Vai trò">{label(user.role)}</td>
                    <td data-label="Trạng thái">
                      <Badge
                        tone={user.status === "ACTIVE" ? "success" : "warning"}
                      >
                        {label(user.status)}
                      </Badge>
                    </td>
                    <td data-label="Ngày tạo">{time(user.createdAt)}</td>
                    <td>
                      <button onClick={() => setSelected(user.id)}>
                        Xem hồ sơ
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <Pagination
        page={page}
        hasNext={!!resource.data?.hasNextPage}
        busy={resource.loading}
        onPage={setPage}
      />
      {selected !== null && (
        <UserDetail
          key={selected}
          id={selected}
          onClose={() => setSelected(null)}
          onSaved={() => {
            setVersion((v) => v + 1);
            setMessage("Đã cập nhật trạng thái tài khoản.");
          }}
        />
      )}
    </>
  );
}
