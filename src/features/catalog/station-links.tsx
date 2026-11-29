"use client";
import { useState } from "react";
import { api } from "@/lib/client-api";
import type { CatalogRow } from "@/lib/contracts";
import { Dialog } from "@/components/dialog";
import { Notice, ResourceState, useResource } from "@/components/ui";
export function StationLinks({
  station,
  onClose,
  onSaved,
}: {
  station: CatalogRow;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [branch, setBranch] = useState(String(station.riverBranchId ?? "")),
    [source, setSource] = useState(String(station.updateSourceId ?? "")),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [version, setVersion] = useState(0),
    [dirty, setDirty] = useState(false);
  const branches = useResource<CatalogRow[]>("admin/catalog/branches", version),
    sources = useResource<CatalogRow[]>("admin/catalog/sources", version);
  const options = branches.data?.filter((b) => b.basinId === station.basinId),
    updating = sources.data?.filter(
      (s) => s.status === "ACTIVE" && s.supportsUpdates === true,
    );
  function close() {
    if (
      !busy &&
      (!dirty || window.confirm("Bỏ các thay đổi liên kết chưa lưu?"))
    )
      onClose();
  }
  async function save(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const riverBranchId = branch === "" ? null : Number(branch),
        updateSourceId = source === "" ? null : Number(source);
      if (
        riverBranchId !== null &&
        !options?.some((b) => b.id === riverBranchId)
      )
        throw new Error(
          "Chọn nhánh thuộc hệ thống sông của trạm hoặc gỡ liên kết.",
        );
      if (
        updateSourceId !== null &&
        !updating?.some((s) => s.id === updateSourceId)
      )
        throw new Error(
          "Chọn nguồn đang hoạt động, hỗ trợ cập nhật hoặc gỡ liên kết.",
        );
      const latest = (await api<CatalogRow[]>("admin/catalog/stations")).find(
        (s) => s.id === station.id,
      );
      if (JSON.stringify(latest) !== JSON.stringify(station))
        throw new Error(
          "Trạm đã thay đổi. Đóng biểu mẫu và tải lại trước khi sửa.",
        );
      await api("admin/catalog/stations/" + station.id + "/hydrology-links", {
        method: "PUT",
        body: JSON.stringify({ riverBranchId, updateSourceId }),
      });
      setDirty(false);
      onSaved();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const unavailable =
    branches.loading || sources.loading || !!branches.error || !!sources.error;
  return (
    <Dialog
      title={"Liên kết thủy văn · " + station.name}
      onClose={close}
      busy={busy}
    >
      {unavailable ? (
        <ResourceState
          loading={branches.loading || sources.loading}
          error={branches.error || sources.error}
          retry={() => setVersion((v) => v + 1)}
        />
      ) : (
        <form onSubmit={save} onChange={() => setDirty(true)}>
          <p>
            Nhánh phải thuộc hệ thống sông của trạm. Nguồn cập nhật phải đang
            hoạt động và hỗ trợ cập nhật.
          </p>
          {error && <Notice tone="error">{error}</Notice>}
          <label>
            Nhánh sông
            <select
              value={branch}
              disabled={busy}
              onChange={(e) => setBranch(e.target.value)}
            >
              <option value="">Gỡ liên kết nhánh</option>
              {branch && !options?.some((b) => String(b.id) === branch) && (
                <option value={branch} disabled>
                  Nhánh hiện tại #{branch} không còn phù hợp
                </option>
              )}
              {options?.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Nguồn cập nhật
            <select
              value={source}
              disabled={busy}
              onChange={(e) => setSource(e.target.value)}
            >
              <option value="">Gỡ liên kết nguồn</option>
              {source && !updating?.some((s) => String(s.id) === source) && (
                <option value={source} disabled>
                  Nguồn hiện tại #{source} không còn phù hợp
                </option>
              )}
              {updating?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <div className="dialog-actions">
            <button type="button" onClick={close} disabled={busy}>
              Hủy
            </button>
            <button className="primary" disabled={busy}>
              {busy ? "Đang lưu…" : "Lưu liên kết"}
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
