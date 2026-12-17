"use client";
import { Badge, Notice } from "@/components/ui";
import { label } from "@/lib/client-api";
import type { AssessedQueueItem } from "@/lib/contracts";
import {
  SCORE_LABELS,
  levelTone,
  percent,
  suggestionTone,
} from "./ai-model";

/** Huy hiệu gợi ý AI trong bảng hàng chờ. */
export function AiBadges({ row }: { row: AssessedQueueItem }) {
  if (!row.assessment)
    return <span className="small muted">Chưa có gợi ý AI</span>;
  const { suggestion, reasons } = row.assessment;
  return (
    <div className="ai-badges">
      <Badge tone={suggestionTone(suggestion)}>{label(suggestion)}</Badge>
      {row.verificationLevel !== "LOW" && (
        <Badge tone={levelTone(row.verificationLevel)}>
          Cần kiểm chứng: {label(row.verificationLevel)}
        </Badge>
      )}
      {reasons.length > 0 && <small>{reasons.join("; ")}</small>}
    </div>
  );
}

/** Khung phân tích AI trong trang xem xét. Luôn kèm lời nhắc rằng AI chỉ gợi ý. */
export function AiDetail({
  row,
  loading,
  error,
}: {
  row: AssessedQueueItem | undefined;
  loading: boolean;
  error: Error | undefined;
}) {
  return (
    <section className="surface padded ai-panel" aria-label="Phân tích AI">
      <h3>Gợi ý của AI</h3>
      <p className="small muted">
        AI chỉ gợi ý thứ tự xem xét, không thay thế quyết định của quản trị
        viên và không xác minh sự thật của nội dung.
      </p>
      {loading ? (
        <p>Đang phân tích…</p>
      ) : error ? (
        <Notice tone="error">
          AI tạm thời không khả dụng. Bạn vẫn có thể duyệt hoặc từ chối bình
          thường.
        </Notice>
      ) : !row ? (
        <p className="muted">Không có gợi ý cho nội dung này.</p>
      ) : !row.assessment ? (
        <Notice>
          Dịch vụ AI chưa được bật hoặc không phản hồi. Bạn vẫn có thể duyệt
          hoặc từ chối bình thường.
        </Notice>
      ) : (
        <>
          <p>
            <Badge tone={suggestionTone(row.assessment.suggestion)}>
              {label(row.assessment.suggestion)}
            </Badge>
          </p>
          {row.assessment.reasons.length > 0 && (
            <ul>
              {row.assessment.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          )}
          <h4>Điểm theo mô hình</h4>
          <ul className="score-list">
            {Object.entries(row.assessment.scores).map(([key, value]) => (
              <li key={key}>
                {SCORE_LABELS[key] ?? key}: <strong>{percent(value)}</strong>
              </li>
            ))}
          </ul>
          <h4>
            Cần kiểm chứng{" "}
            <Badge tone={levelTone(row.verificationLevel)}>
              {label(row.verificationLevel)}
            </Badge>
          </h4>
          {row.assessment.verification?.signals.length ? (
            <ul>
              {row.assessment.verification.signals.map((signal) => (
                <li key={signal}>{signal}</li>
              ))}
            </ul>
          ) : (
            <p className="muted">Không thấy dấu hiệu tin đồn đáng chú ý.</p>
          )}
          <p className="small muted">
            Dấu hiệu tin đồn chỉ nhận ra văn phong rập khuôn (ví dụ kêu gọi chia
            sẻ dây chuyền), có thể bỏ sót tin đồn viết khác.
          </p>
          {row.dataCheck && row.dataCheck.status !== "NO_CHECKABLE_CLAIM" && (
            <>
              <h4>
                Đối chiếu dữ liệu mưa{" "}
                <Badge
                  tone={
                    row.dataCheck.status === "NOT_SUPPORTED_BY_DATA"
                      ? "warning"
                      : row.dataCheck.status === "SUPPORTED_BY_DATA"
                        ? "success"
                        : ""
                  }
                >
                  {label(row.dataCheck.status)}
                </Badge>
              </h4>
              <p>{row.dataCheck.summary}</p>
              {row.dataCheck.evidence.length > 0 && (
                <ul>
                  {row.dataCheck.evidence.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </>
          )}
          <p className="small muted">Mô hình: {row.assessment.modelVersion}</p>
        </>
      )}
    </section>
  );
}
