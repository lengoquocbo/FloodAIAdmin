export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      cache: "no-store",
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError(0, "Không kết nối được máy chủ. Vui lòng thử lại.");
  }
  if (!response.ok) {
    if (
      response.status === 401 &&
      !path.includes("/auth/login") &&
      typeof window !== "undefined"
    ) {
      window.dispatchEvent(new Event("floodai-session-expired"));
    }
    const problem = await response.json().catch(() => null);
    const messages: Record<number, string> = {
      401: "Phiên đã hết hạn. Vui lòng đăng nhập lại.",
      403: "Tài khoản không có quyền quản trị.",
      404: "Bản ghi không còn tồn tại.",
      409: "Bản ghi đã thay đổi hoặc được xử lý. Tải lại trước khi tiếp tục.",
      422: "Điểm dự báo chưa được kích hoạt hoặc chưa hỗ trợ dữ liệu này.",
      429: "Quá nhiều yêu cầu. Vui lòng thử lại sau.",
      502: "Backend chưa sẵn sàng. Kiểm tra server rồi thử lại.",
      503: "Dịch vụ hiện chưa sẵn sàng.",
    };
    throw new ApiError(
      response.status,
      messages[response.status] ||
        problem?.message ||
        "Yêu cầu không thành công. Kiểm tra thông tin nhập và thử lại.",
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
export function api<T>(path: string, init?: RequestInit) {
  return request<T>("/api/backend/" + path, init);
}
export const time = (value: unknown) => {
  if (typeof value !== "string") return "Chưa có thông tin";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Chưa có thông tin"
    : new Intl.DateTimeFormat("vi-VN", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "Asia/Ho_Chi_Minh",
      }).format(date);
};

export function label(value: unknown): string {
  const labels: Record<string, string> = {
    USER: "Thành viên",
    ADMIN: "Quản trị viên",
    LOCKED: "Đã khóa",
    RESOLVED: "Đã xử lý",
    DISMISSED: "Đã bác báo cáo",
    SOURCE_LOCAL_UNVERIFIED: "Giờ nguồn chưa xác minh",
    VIETNAM_LOCAL: "Giờ Việt Nam",
    UTC: "UTC",
    PENDING_VERIFICATION: "Chờ xác minh",
    DRAFT: "Bản nháp",
    PROBING: "Đang khảo sát",
    UNSUPPORTED: "Chưa hỗ trợ",
    DISABLED: "Đã tắt",
    CANDIDATE: "Lưu vực đề xuất",
    AVAILABLE: "Có dữ liệu",
    THRESHOLD_UNAVAILABLE: "Chưa có ngưỡng tham chiếu",
    VERIFIED: "Đã xác minh",
    UNVERIFIED: "Chưa xác minh",
    VALID: "Dữ liệu hợp lệ",
    STALE: "Dữ liệu cũ",
    UNAVAILABLE: "Chưa có dữ liệu",
    RIVER_BRANCH: "Nhánh sông",
    UPDATE_HYDROLOGY_LINKS: "Cập nhật liên kết thủy văn",
    ACTIVE: "Hoạt động",
    INACTIVE: "Đã tắt",
    city: "Thành phố",
    province: "Tỉnh",
    PENDING: "Chờ duyệt",
    APPROVED: "Đã duyệt",
    REJECTED: "Bị từ chối",
    HIDDEN: "Đã ẩn",
    HISTORICAL: "Dữ liệu lịch sử",
    APPROVE: "Duyệt hiển thị",
    REJECT: "Từ chối",
    HIDE: "Ẩn nội dung",
    CREATE: "Tạo mới",
    UPDATE: "Cập nhật",
    DATA_SOURCE: "Nguồn dữ liệu",
    AREA: "Khu vực",
    BASIN: "Hệ thống sông",
    STATION: "Trạm quan trắc",
    METRIC: "Thông số đo",
    LIKELY_OK: "Có vẻ ổn",
    REVIEW: "Nên xem kỹ",
    REVIEW_HIGH: "Ưu tiên xem",
    LOW: "Thấp",
    MEDIUM: "Trung bình",
    HIGH: "Cao",
    NO_CHECKABLE_CLAIM: "Không có khẳng định đối chiếu được",
    SUPPORTED_BY_DATA: "Khớp dữ liệu hệ thống",
    NOT_SUPPORTED_BY_DATA: "Chưa khớp dữ liệu hệ thống",
    INCONCLUSIVE: "Chưa đủ để kết luận",
    LISFLOOD_LOCAL: "LISFLOOD chạy cục bộ",
    LISFLOOD_LOCAL_RUN: "Chạy mô hình LISFLOOD cục bộ, không phải sản phẩm GloFAS chính thức",
    RAINFALL_FORCING_OPEN_METEO_FORECAST: "Mưa đầu vào là dự báo Open-Meteo",
    LISFLOOD_NOT_LOCALLY_CALIBRATED: "Chưa hiệu chỉnh và chưa kiểm định với số đo thực",
  };
  return value === null || value === undefined
    ? "Chưa có thông tin"
    : labels[String(value)] || String(value);
}
