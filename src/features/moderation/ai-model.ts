import type {
  AiSuggestion,
  AssessedQueueItem,
  QueueItem,
  RiskLevel,
} from "@/lib/contracts";

/** Thứ tự ưu tiên xem: số nhỏ hơn là cần xem trước. Giá trị lạ hoặc thiếu coi như thấp nhất. */
export function suggestionRank(suggestion: string | null | undefined): number {
  return suggestion === "REVIEW_HIGH" ? 0 : suggestion === "REVIEW" ? 1 : 2;
}
export function levelRank(level: string | null | undefined): number {
  return level === "HIGH" ? 0 : level === "MEDIUM" ? 1 : 2;
}
/** Mức ưu tiên chung = mức khẩn nhất giữa gợi ý ngôn từ và mức cần kiểm chứng. */
export function rowRank(row: AssessedQueueItem): number {
  return Math.min(
    suggestionRank(row.assessment?.suggestion),
    levelRank(row.verificationLevel),
  );
}
export function suggestionTone(
  suggestion: AiSuggestion | string | null | undefined,
): "danger" | "warning" | "success" {
  return suggestion === "REVIEW_HIGH"
    ? "danger"
    : suggestion === "REVIEW"
      ? "warning"
      : "success";
}
export function levelTone(
  level: RiskLevel | string | null | undefined,
): "danger" | "warning" | "" {
  return level === "HIGH" ? "danger" : level === "MEDIUM" ? "warning" : "";
}
/** Hàng chờ không có AI (backend cũ hoặc dịch vụ AI lỗi): bọc mục thường thành dạng có AI rỗng. */
export function fromPlain(items: QueueItem[]): AssessedQueueItem[] {
  return items.map((item) => ({
    item,
    assessment: null,
    dataCheck: null,
    verificationLevel: "LOW",
  }));
}
/** True khi ít nhất một mục có gợi ý AI. */
export function hasAiData(rows: AssessedQueueItem[] | undefined): boolean {
  return !!rows?.some((row) => row.assessment !== null);
}
/** Điểm 0..1 hiển thị dạng phần trăm; giá trị không hợp lệ hiển thị "—". */
export function percent(value: number | null | undefined): string {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.round(Math.min(Math.max(value, 0), 1) * 100) + "%"
    : "—";
}
export const SCORE_LABELS: Record<string, string> = {
  toxic: "Độc hại",
  abusive: "Xúc phạm",
  spam: "Spam / quảng cáo",
};
