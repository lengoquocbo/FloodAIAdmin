import type { ForecastLocation } from "@/lib/contracts";
export function forecastNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value)
    ? new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(value)
    : "Chưa có dữ liệu";
}
export function supportsDirectFlow(point: ForecastLocation) {
  return (
    point.status === "ACTIVE" &&
    Array.isArray(point.availableCapabilities) &&
    point.availableCapabilities.includes("GLOFAS_DIRECT")
  );
}
export function forecastDate(value: string) {
  const date = new Date(value + "T00:00:00Z");
  if (
    value.length !== 10 ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  )
    return "Chưa có ngày hợp lệ";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(date);
}
