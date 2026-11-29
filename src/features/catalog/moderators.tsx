"use client";
import { useState } from "react";
import { api, time } from "@/lib/client-api";
import type {
  CatalogRow,
  ModeratorAssignment,
  Page,
  User,
} from "@/lib/contracts";
import { Dialog } from "@/components/dialog";
import {
  Notice,
  Pagination,
  ResourceState,
  useResource,
} from "@/components/ui";
export function Moderators({
  area,
  onClose,
}: {
  area: CatalogRow;
  onClose: () => void;
}) {
  const [query, setQuery] = useState(""),
    [search, setSearch] = useState(""),
    [page, setPage] = useState(1),
    [chosen, setChosen] = useState(""),
    [version, setVersion] = useState(0),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [removing, setRemoving] = useState<number | null>(null);
  const path = "admin/areas/" + area.id + "/moderators";
  const assigned = useResource<ModeratorAssignment[]>(path, version);
  const users = useResource<Page<User>>(
    "admin/users?role=USER&status=ACTIVE&pageSize=20&page=" +
      page +
      "&search=" +
      encodeURIComponent(search),
    version,
  );
  async function assign() {
    const id = Number(chosen);
    if (
      busy ||
      !users.data?.items.some((u) => u.id === id) ||
      !Number.isSafeInteger(id)
    )
      return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const latest = await api<User>("admin/users/" + id);
      if (latest.role !== "USER" || latest.status !== "ACTIVE")
        throw new Error("Tài khoản không còn đủ điều kiện. Tải lại danh sách.");
      await api(path + "/" + id, { method: "PUT" });
      setChosen("");
      setVersion((v) => v + 1);
      setMessage("Đã phân công kiểm duyệt viên.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function revoke(id: number) {
    if (busy || removing !== id) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api(path + "/" + id, { method: "DELETE" });
      setRemoving(null);
      setVersion((v) => v + 1);
      setMessage("Đã thu hồi phân công.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      title={"Kiểm duyệt viên · " + area.name}
      busy={busy}
      onClose={onClose}
    >
      <Notice>
        Phân công áp dụng cho khu vực này và các địa phương con theo backend.
        Kiểm duyệt viên vẫn có vai trò USER; quyền chỉ có hiệu lực khi tài khoản
        và khu vực đang hoạt động.
      </Notice>
      {error && <Notice tone="error">{error}</Notice>}
      {message && <Notice tone="success">{message}</Notice>}
      <h3>Đang được phân công trực tiếp</h3>
      <p className="small muted">
        Quyền kế thừa từ khu vực cha có thể vẫn còn sau khi thu hồi một phân
        công trực tiếp.
      </p>
      {assigned.loading || assigned.error || !assigned.data?.length ? (
        <ResourceState
          loading={assigned.loading}
          error={assigned.error}
          retry={() => setVersion((v) => v + 1)}
          empty="Chưa phân công kiểm duyệt viên"
        />
      ) : (
        assigned.data.map((item) => (
          <div className="assignment-row" key={item.userId}>
            <div>
              <strong>{item.displayName}</strong>
              <p className="small">
                Tài khoản #{item.userId} · Người phân công #{item.assignedById}
                <br />
                {time(item.assignedAt)}
              </p>
            </div>
            {removing === item.userId ? (
              <div>
                <p>Xác nhận thu hồi phân công trực tiếp này?</p>
                <div className="row-actions">
                  <button disabled={busy} onClick={() => setRemoving(null)}>
                    Hủy
                  </button>
                  <button disabled={busy} onClick={() => revoke(item.userId)}>
                    Xác nhận thu hồi
                  </button>
                </div>
              </div>
            ) : (
              <button disabled={busy} onClick={() => setRemoving(item.userId)}>
                Thu hồi
              </button>
            )}
          </div>
        ))
      )}
      <h3>Thêm phân công</h3>
      {area.isActive !== true ? (
        <Notice>Khu vực đang tắt; không thể thêm phân công.</Notice>
      ) : (
        <>
          <form
            className="filters"
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(query.trim());
              setPage(1);
              setChosen("");
            }}
          >
            <label className="grow">
              Tìm thành viên đang hoạt động
              <input
                value={query}
                maxLength={254}
                onChange={(e) => setQuery(e.target.value)}
                disabled={busy}
              />
            </label>
            <button disabled={busy}>Tìm tài khoản</button>
          </form>
          {users.loading || users.error ? (
            <ResourceState
              loading={users.loading}
              error={users.error}
              retry={() => setVersion((v) => v + 1)}
            />
          ) : (
            <label>
              Tài khoản
              <select
                value={chosen}
                disabled={busy}
                onChange={(e) => setChosen(e.target.value)}
              >
                <option value="">Chọn thành viên</option>
                {users.data?.items.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName} · {u.email} (#{u.id})
                  </option>
                ))}
              </select>
            </label>
          )}
          <Pagination
            page={page}
            hasNext={!!users.data?.hasNextPage}
            busy={users.loading || busy}
            onPage={(next) => {
              setChosen("");
              setPage(next);
            }}
          />
          <div className="dialog-actions">
            <button
              className="primary"
              disabled={
                busy ||
                !chosen ||
                users.loading ||
                !!users.error ||
                assigned.loading ||
                !!assigned.error
              }
              onClick={assign}
            >
              {busy ? "Đang lưu…" : "Phân công"}
            </button>
          </div>
        </>
      )}
    </Dialog>
  );
}
