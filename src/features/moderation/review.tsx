"use client";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { api, time, label } from "@/lib/client-api";
import type {
  AssessedQueueItem,
  History,
  Page,
  QueueItem,
} from "@/lib/contracts";
import { AiDetail } from "./ai-hint";
import {
  Badge,
  Heading,
  Notice,
  ResourceState,
  useResource,
} from "@/components/ui";
import { Dialog } from "@/components/dialog";
export function Review({ kind, id }: { kind: "post" | "comment"; id: number }) {
  const params = useSearchParams(),
    page = Math.max(1, Number(params.get("page")) || 1);
  const returnParam = params.get("returnTo");
  const returnTo = returnParam?.startsWith("/moderation?")
    ? returnParam
    : "/moderation?kind=" + kind;
  const path =
    "admin/moderation/queue?kind=" +
    kind +
    "&page=" +
    page +
    "&pageSize=20&unassigned=" +
    (new URLSearchParams(returnParam?.split("?")[1]).get("unassigned") ===
      "true");
  const [version, setVersion] = useState(0),
    [decision, setDecision] = useState<"approve" | "reject" | null>(null),
    [reason, setReason] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  const [image, setImage] = useState<number | null>(null);
  const resource = useResource<Page<QueueItem>>(path, version);
  const history = useResource<Page<History>>(
    "admin/moderation/history?" +
      (kind === "post" ? "postId=" : "commentId=") +
      id +
      "&pageSize=100",
    version,
  );
  const item = resource.data?.items.find((row) => row.id === id);
  // Gợi ý AI tải riêng và độc lập với `resource`: kết quả AI và đối chiếu mưa đổi theo thời gian, nên không được dùng
  // trong phép so sánh snapshot ở decide(); nếu AI lỗi thì việc duyệt/từ chối vẫn hoạt động.
  const assessed = useResource<Page<AssessedQueueItem>>(
    path.replace(
      "admin/moderation/queue?",
      "admin/moderation/queue/assessed?",
    ),
    version,
  );
  const aiRow = assessed.data?.items.find((row) => row.item.id === id);
  async function decide() {
    if (!decision || !item) return;
    setBusy(true);
    setError("");
    try {
      const fresh = await api<Page<QueueItem>>(path);
      const latest = fresh.items.find((row) => row.id === id);
      if (!latest || JSON.stringify(latest) !== JSON.stringify(item))
        throw new Error(
          "Nội dung đã thay đổi hoặc không còn trong hàng chờ của trang này. Đóng xác nhận và tải lại để kiểm tra.",
        );
      await api(
        "admin/" +
          (kind === "post" ? "posts" : "comments") +
          "/" +
          id +
          "/" +
          decision,
        {
          method: "POST",
          body: JSON.stringify({
            reason: decision === "reject" ? reason.trim() : null,
          }),
        },
      );
      setSuccess(
        decision === "approve"
          ? "Đã cho phép hiển thị công khai."
          : "Đã từ chối nội dung.",
      );
      setDecision(null);
      setVersion((v) => v + 1);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Link href={returnTo} className="back-link">
        ← Về hàng chờ
      </Link>
      <Heading
        title={kind === "post" ? "Xem xét bài viết" : "Xem xét bình luận"}
        description={"Nội dung #" + id + " · Chỉ dành cho quản trị viên."}
      >
        {item && !success && <Badge tone="warning">◷ Chờ duyệt</Badge>}
      </Heading>
      {success && (
        <Notice tone="success">
          {success} <Link href={returnTo}>Về hàng chờ</Link>
        </Notice>
      )}
      {!item ? (
        <section className="surface">
          <ResourceState
            loading={resource.loading}
            error={resource.error}
            retry={() => setVersion((v) => v + 1)}
            empty={
              success
                ? "Nội dung đã rời hàng chờ"
                : "Không tìm thấy trong trang hàng chờ này. Có thể nội dung đã được xử lý."
            }
          />
        </section>
      ) : (
        <div className="review-grid">
          <article className="surface padded">
            <div className="metadata-grid">
              <div>
                <small>Tác giả</small>
                <strong>{item.author.displayName}</strong>
              </div>
              <div>
                <small>Khu vực</small>
                <strong>#{item.areaId}</strong>
              </div>
              <div>
                <small>Thời điểm gửi</small>
                <span>API chưa cung cấp</span>
              </div>
              {item.parentPostId && (
                <div>
                  <small>Bài viết liên quan</small>
                  <strong>#{item.parentPostId}</strong>
                </div>
              )}
            </div>
            <h2>{item.title || "Bình luận đang xem xét"}</h2>
            <p className="full-content">{item.content}</p>
            {item.media.length > 0 && (
              <>
                <h3>Ảnh đính kèm ({item.media.length})</h3>
                <p className="small muted">
                  Chỉ tải qua phiên quản trị. Không có liên kết ảnh công khai.
                </p>
                <div className="media-grid">
                  {item.media.map((media) => (
                    <button
                      key={media.id}
                      className="media-button"
                      onClick={() => setImage(media.id)}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={"/api/backend/posts/" + id + "/media/" + media.id}
                        alt={"Ảnh đính kèm " + media.id}
                      />
                      <span>Xem ảnh kích thước lớn</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </article>
          <aside className="review-panel">
            <AiDetail
              row={aiRow}
              loading={assessed.loading}
              error={assessed.error}
            />
            <section className="surface padded">
              <h3>Hướng dẫn kiểm duyệt</h3>
              <p>
                Duyệt bài cho phép công khai nội dung, không đồng nghĩa xác minh
                hiện tượng được báo cáo.
              </p>
              <button
                className="primary full"
                disabled={busy || !!success}
                onClick={() => {
                  setError("");
                  setDecision("approve");
                }}
              >
                Duyệt {kind === "post" ? "bài" : "bình luận"}
              </button>
              <button
                className="danger full"
                disabled={busy || !!success}
                onClick={() => {
                  setError("");
                  setDecision("reject");
                }}
              >
                Từ chối
              </button>
            </section>
            <section className="surface padded">
              <h3>Lịch sử kiểm duyệt</h3>
              {history.loading ? (
                <p>Đang tải…</p>
              ) : history.error ? (
                <Notice tone="error">{history.error.message}</Notice>
              ) : history.data?.items.length ? (
                history.data.items.map((record) => (
                  <div className="history-entry" key={record.id}>
                    <strong>
                      {label(record.action)} · Quản trị viên #{record.adminId}
                    </strong>
                    <small>{time(record.createdAt)}</small>
                    {record.reason && <p>{record.reason}</p>}
                  </div>
                ))
              ) : (
                <p className="muted">Chưa có quyết định được ghi nhận.</p>
              )}
              {history.data?.hasNextPage && (
                <p>Còn bản ghi cũ hơn trong mục Nhật ký.</p>
              )}
            </section>
            <section className="surface padded">
              <h3>Kiểm tra đồng thời</h3>
              <p>
                Kiểm tra lại nội dung trước khi gửi quyết định. Nếu bản ghi đã
                đổi trạng thái, hãy tải lại.
              </p>
              <button
                onClick={() => {
                  setVersion((v) => v + 1);
                  setError("");
                }}
              >
                Tải lại
              </button>
            </section>
          </aside>
        </div>
      )}
      {decision && item && (
        <Dialog
          title={
            decision === "approve"
              ? "Xác nhận cho phép công khai"
              : "Từ chối nội dung"
          }
          busy={busy}
          onClose={() => setDecision(null)}
        >
          <p>
            <strong>{item.title || "Bình luận #" + id}</strong>
          </p>
          <p>
            {decision === "approve"
              ? "Nội dung này sẽ được hiển thị công khai sau khi backend chấp nhận quyết định."
              : "Tác giả sẽ nhận được lý do từ chối."}
          </p>
          {decision === "reject" && (
            <label>
              Lý do từ chối
              <textarea
                required
                maxLength={1000}
                value={reason}
                disabled={busy}
                onChange={(e) => setReason(e.target.value)}
              />
            </label>
          )}
          {error && <Notice tone="error">{error}</Notice>}
          <div className="dialog-actions">
            <button disabled={busy} onClick={() => setDecision(null)}>
              Hủy
            </button>
            <button
              className={decision === "approve" ? "primary" : "danger"}
              disabled={busy || (decision === "reject" && !reason.trim())}
              onClick={decide}
            >
              {busy ? "Đang xử lý…" : "Xác nhận"}
            </button>
          </div>
        </Dialog>
      )}
      {image !== null && (
        <Dialog title="Ảnh đính kèm nội bộ" onClose={() => setImage(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="large-image"
            src={"/api/backend/posts/" + id + "/media/" + image}
            alt="Ảnh đính kèm đầy đủ"
          />
        </Dialog>
      )}
    </>
  );
}
