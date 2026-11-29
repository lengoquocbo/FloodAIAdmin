export type User = {
  id: number;
  email: string;
  displayName: string;
  role: string;
  status: string;
  createdAt: string;
};
export type Page<T> = {
  page: number;
  pageSize: number;
  hasNextPage: boolean;
  items: T[];
};
export type QueueItem = {
  kind: "POST" | "COMMENT";
  id: number;
  parentPostId: number | null;
  areaId: number;
  author: { id: number; displayName: string };
  title: string | null;
  content: string;
  media: { id: number; mediaType: string; sortOrder: number }[];
};
export type Report = {
  id: number;
  reporterId: number;
  postId: number | null;
  commentId: number | null;
  parentPostId: number;
  content: string;
  contentStatus: string;
  contentDeleted: boolean;
  reason: string;
  pendingReporterCount: number;
};
export type History = {
  id: number;
  adminId: number;
  postId: number | null;
  commentId: number | null;
  action: string;
  reason: string | null;
  createdAt: string;
};
export type CatalogRow = {
  id: number;
  [key: string]: string | number | boolean | null;
};
export type Field = {
  key: string;
  label: string;
  type?: "text" | "number" | "textarea" | "checkbox" | "url" | "select";
  options?: { value: string; label: string }[];
  required?: boolean;
  immutable?: boolean;
  max?: number;
  min?: number;
  step?: string;
};
export type Collection =
  "areas" | "basins" | "branches" | "stations" | "metrics" | "sources";

export type ModeratorAssignment = {
  userId: number;
  displayName: string;
  areaId: number;
  assignedById: number;
  assignedAt: string;
};
export type ReportHistory = {
  id: number;
  reporterId: number;
  postId: number | null;
  commentId: number | null;
  parentPostId: number;
  reportReason: string;
  resolution: string;
  resolutionReason: string | null;
  resolvedById: number | null;
  resolvedAt: string | null;
};
export type ForecastBasin = {
  code: string;
  name: string;
  description: string;
  status: string;
  forecastAvailability: string;
};
export type ForecastLocation = {
  code: string;
  name: string;
  basinCode: string;
  riverBranchCode: string;
  provider: string;
  modelVersion: string;
  status: string;
  availableCapabilities: string[];
  gridVerificationStatus: string;
  thresholdStatus: string;
  reference: {
    p90M3s: number | null;
    p95M3s: number | null;
    p99M3s: number | null;
  } | null;
};
export type FlowForecast = {
  stationCode: string;
  stationName: string;
  basinCode: string;
  source: string;
  sourceUrl: string;
  modelVersion: string;
  fetchedAt: string;
  dischargeUnit: string;
  dayBasis: string;
  isOfficialFloodWarning: boolean;
  dailyForecasts:
    | { targetDateUtc: string; dischargeM3s: number; flowSignalLabel: string }[]
    | null;
  summary: {
    summaryMessage: string;
    peakDischargeM3s: number;
    peakDateUtc: string;
    trend: string;
  } | null;
  dataQuality: {
    status: string;
    isStale: boolean;
    limitations: string[];
  } | null;
  limitations: string[];
};
