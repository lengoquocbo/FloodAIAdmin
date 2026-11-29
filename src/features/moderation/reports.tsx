"use client";
import { useState } from "react";
import { ReportHistoryView } from "./report-history";
import type { Page, Report } from "@/lib/contracts";
import { api, label } from "@/lib/client-api";
import {
  Heading,
  Badge,
  Notice,
  Pagination,
  ResourceState,
  useResource,
} from "@/components/ui";
import { Dialog } from "@/components/dialog";
export function Reports() {
  const [historyTab, setHistoryTab] = useState(false),
    [reason, setReason] = useState("");
  const [page, setPage] = useState(1),
    [version, setVersion] = useState(0),
    [selected, setSelected] = useState<Report | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  const path = "admin/content-reports?page=" + page + "&pageSize=20";
  const {
    data,
    error: loadError,
    loading,
  } = useResource<Page<Report>>(historyTab ? null : path, version);
  function closeReport() {
    if (
      !busy &&
      (!reason.trim() || window.confirm("Bỏ lý do xử lý chưa lưu?"))
    ) {
      setSelected(null);
      setReason("");
    }
  }
  async function resolve(resolution: "RESOLVED" | "DISMISSED") {
    if (!selected || busy) return;
    if (!reason.trim() || reason.trim().length > 1000) {
      setError("Nhập lý do xử lý từ 1 đến 1000 ký tự.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const fresh = await api<Page<Report>>(path);
      const latest = fresh.items.find((r) => r.id === selected.id);
      if (!latest || JSON.stringify(latest) !== JSON.stringify(selected))
        throw new Error(
          "Báo cáo đã thay đổi. Đóng chi tiết và tải lại trước khi xử lý.",
        );
      await api("admin/content-reports/" + selected.id + "/resolve", {
        method: "POST",
        body: JSON.stringify({ resolution, reason: reason.trim() }),
      });
      setSelected(null);
      setReason("");
      setMessage(
        "Đã ghi nhận kết quả xử lý báo cáo. Trạng thái nội dung không tự thay đổi.",
      );
      setVersion((v) => v + 1);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Heading
        title="Báo cáo vi phạm"
        description="Xem và xử lý báo cáo từ người dùng"
      >
        <button onClick={() => setVersion((v) => v + 1)} disabled={loading}>
          Tải lại
        </button>
      </Heading>
      <div className="tabs">
        <button
          className={!historyTab ? "active" : ""}
          onClick={() => setHistoryTab(false)}
        >
          Chưa xử lý
        </button>
        <button
          className={historyTab ? "active" : ""}
          onClick={() => setHistoryTab(true)}
        >
          Lịch sử xử lý
        </button>
      </div>
      {message && <Notice tone="success">{message}</Notice>}
      {historyTab ? (
        <ReportHistoryView key={version} />
      ) : (
        <>
          <section className="surface">
            {loading || loadError || !data?.items.length ? (
              <ResourceState
                loading={loading}
                error={loadError}
                retry={() => setVersion((v) => v + 1)}
                empty="Không còn báo cáo chờ xử lý"
              />
            ) : (
              <div className="table-wrap">
                <table className="responsive-table">
                  <thead>
                    <tr>
                      <th>Báo cáo / Loại</th>
                      <th>Nội dung</th>
                      <th>Lý do</th>
                      <th>Người báo cáo</th>
                      <th>Trạng thái</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((row) => (
                      <tr key={row.id}>
                        <td data-label="Báo cáo">
                          #{row.id}
                          <small>
                            {row.commentId ? "Bình luận" : "Bài viết"}
                          </small>
                        </td>
                        <td data-label="Nội dung">
                          <p className="excerpt">{row.content}</p>
                        </td>
                        <td data-label="Lý do">{row.reason}</td>
                        <td data-label="Người báo cáo">
                          #{row.reporterId}
                          <small>
                            {row.pendingReporterCount} người báo cáo khác nhau
                          </small>
                        </td>
                        <td data-label="Trạng thái">
                          <Badge tone="warning">◷ Chưa xử lý</Badge>
                        </td>
                        <td>
                          <button
                            onClick={() => {
                              setSelected(row);
                              setReason("");
                              setError("");
                            }}
                          >
                            Xem chi tiết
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
            hasNext={!!data?.hasNextPage}
            busy={loading}
            onPage={setPage}
          />
        </>
      )}
      {selected && (
        <Dialog
          title={"Xem xét báo cáo #" + selected.id}
          busy={busy}
          onClose={closeReport}
        >
          <Notice>
            Báo cáo là phản ánh cần xem xét, không tự chứng minh vi phạm.
          </Notice>
          <h3>Nội dung được báo cáo</h3>
          <p className="full-content">{selected.content}</p>
          <p>
            Trạng thái nội dung: {label(selected.contentStatus)}
            {selected.contentDeleted ? " · Đã xóa" : ""}
          </p>
          <h3>Lý do báo cáo</h3>
          <p>{selected.reason}</p>
          <p className="small">
            Hai lựa chọn dưới đây chỉ xử lý báo cáo, không duyệt, ẩn hoặc xóa
            nội dung. API chưa cung cấp thời điểm báo cáo.
          </p>
          <label>
            Lý do xử lý *
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={1000}
              rows={3}
              disabled={busy}
              placeholder="Nêu căn cứ xử lý hoặc bác báo cáo…"
            />
          </label>
          {error && <Notice tone="error">{error}</Notice>}
          <div className="dialog-actions">
            <button disabled={busy} onClick={closeReport}>
              Đóng
            </button>
            <button
              disabled={busy || !reason.trim()}
              onClick={() => resolve("DISMISSED")}
            >
              Bác báo cáo · Giữ nội dung
            </button>
            <button
              className="primary"
              disabled={busy || !reason.trim()}
              onClick={() => resolve("RESOLVED")}
            >
              {busy ? "Đang ghi nhận…" : "Đánh dấu đã xử lý"}
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
