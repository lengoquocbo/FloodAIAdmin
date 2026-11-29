"use client";
import { useEffect, useState } from "react";
import type { CatalogRow, Collection, Field } from "@/lib/contracts";
import { api } from "@/lib/client-api";
import { safeReference } from "@/lib/policy";
import { Notice, useResource } from "@/components/ui";
import { Dialog } from "@/components/dialog";
import { catalogConfig } from "./config";
export function CatalogEditor({
  collection,
  row,
  coordinates,
  onClose,
  onSaved,
}: {
  collection: Collection;
  row: CatalogRow | null;
  coordinates?: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const fields: Field[] = coordinates
    ? [
        {
          key: "latitude",
          label: "Vĩ độ thời tiết",
          type: "number",
          min: -90,
          max: 90,
          step: "any",
        },
        {
          key: "longitude",
          label: "Kinh độ thời tiết",
          type: "number",
          min: -180,
          max: 180,
          step: "any",
        },
      ]
    : catalogConfig[collection].fields;
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [dirty, setDirty] = useState(false);
  const [lookupVersion, setLookupVersion] = useState(0);
  const areas = useResource<CatalogRow[]>(
      fields.some((f) => f.key === "areaId") ? "admin/catalog/areas" : null,
      lookupVersion,
    ),
    basins = useResource<CatalogRow[]>(
      fields.some((f) => f.key === "basinId") ? "admin/catalog/basins" : null,
      lookupVersion,
    );
  const lookupUnavailable =
    areas.loading || basins.loading || !!areas.error || !!basins.error;
  useEffect(() => {
    const guard = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  function close() {
    if (
      !busy &&
      (!dirty ||
        window.confirm("Bạn có thay đổi chưa lưu. Bỏ các thay đổi này?"))
    )
      onClose();
  }
  async function save(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = new FormData(event.currentTarget),
        body: Record<string, unknown> = {};
      for (const field of fields) {
        const value = data.get(field.key);
        body[field.key] =
          field.type === "checkbox"
            ? value === "on"
            : field.type === "number"
              ? value === "" || value === null
                ? null
                : Number(value)
              : String(value ?? "").trim() || null;
      }
      if (coordinates && (body.latitude === null) !== (body.longitude === null))
        throw new Error("Nhập đủ hai tọa độ hoặc để trống cả hai.");
      for (const field of fields) {
        if (
          field.required &&
          (body[field.key] === null || body[field.key] === "")
        )
          throw new Error("Vui lòng nhập " + field.label.toLowerCase() + ".");
        if (
          field.type === "number" &&
          body[field.key] !== null &&
          !Number.isFinite(body[field.key])
        )
          throw new Error("Số nhập không hợp lệ.");
      }
      if (
        collection === "sources" &&
        body.sourceType === "HISTORICAL" &&
        body.supportsUpdates
      )
        throw new Error("Nguồn lịch sử không hỗ trợ cập nhật liên tục.");
      if (typeof body.url === "string") {
        const url = new URL(body.url);
        if (url.username || url.password || url.search || url.hash)
          throw new Error(
            "Không lưu thông tin đăng nhập, query hoặc fragment trong URL nguồn.",
          );
      }
      if (row) {
        const latest = await api<CatalogRow[]>("admin/catalog/" + collection);
        if (
          JSON.stringify(latest.find((x) => x.id === row.id)) !==
          JSON.stringify(row)
        )
          throw new Error(
            "Bản ghi đã thay đổi. Hủy biểu mẫu và tải lại trước khi sửa.",
          );
      }
      await api(
        "admin/catalog/" +
          collection +
          (row ? "/" + row.id : "") +
          (coordinates ? "/weather-location" : ""),
        { method: row ? "PUT" : "POST", body: JSON.stringify(body) },
      );
      setDirty(false);
      onSaved();
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      title={
        coordinates
          ? "Cấu hình tọa độ thời tiết"
          : (row ? "Chỉnh sửa " : "Thêm ") +
            catalogConfig[collection].label.toLowerCase()
      }
      busy={busy}
      onClose={close}
    >
      <form onSubmit={save} onChange={() => setDirty(true)}>
        {error && <Notice tone="error">{error}</Notice>}
        {(areas.error || basins.error) && (
          <Notice tone="error">
            Chưa tải được danh mục liên quan.{" "}
            <button
              type="button"
              onClick={() => setLookupVersion((v) => v + 1)}
            >
              Tải lại danh mục
            </button>
          </Notice>
        )}
        {coordinates && (
          <p>
            Điểm đại diện dùng để lấy thời tiết. Để trống cả hai trường sẽ gỡ
            tọa độ.
          </p>
        )}
        <div className="form-grid">
          {fields.map((field) => {
            const choices =
              field.key === "areaId"
                ? areas.data
                : field.key === "basinId"
                  ? basins.data
                  : undefined;
            const value = coordinates
              ? row?.[
                  field.key === "latitude"
                    ? "weatherLatitude"
                    : "weatherLongitude"
                ]
              : field.key === "isActive" && collection === "sources"
                ? row?.status === "ACTIVE"
                : field.key === "url"
                  ? safeReference(String(row?.url || ""))
                  : row?.[field.key];
            return (
              <label
                key={field.key}
                className={field.type === "checkbox" ? "checkbox-label" : ""}
              >
                {field.label}
                {field.required ? " *" : ""}
                {field.type === "checkbox" ? (
                  <input
                    name={field.key}
                    type="checkbox"
                    defaultChecked={row ? !!value : field.key === "isActive"}
                    disabled={busy}
                  />
                ) : field.options ? (
                  <select
                    name={field.key}
                    defaultValue={String(value ?? "")}
                    disabled={busy}
                  >
                    <option value="">Dùng giá trị mặc định của server</option>
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : choices ? (
                  <select
                    name={field.key}
                    defaultValue={String(value ?? "")}
                    required={field.required}
                    disabled={busy || (!!row && !!field.immutable)}
                  >
                    <option value="">Chọn {field.label.toLowerCase()}</option>
                    {choices.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <textarea
                    name={field.key}
                    defaultValue={String(value ?? "")}
                    maxLength={2000}
                    disabled={busy}
                  />
                ) : (
                  <input
                    name={field.key}
                    type={field.type || "text"}
                    defaultValue={String(value ?? "")}
                    readOnly={!!row && field.immutable}
                    required={field.required}
                    min={field.min}
                    max={field.max}
                    step={field.step || "1"}
                    maxLength={
                      field.key === "url"
                        ? 2048
                        : field.key === "code"
                          ? 64
                          : 160
                    }
                    disabled={busy}
                  />
                )}
                {row && field.immutable && field.type === "number" && (
                  <input
                    type="hidden"
                    name={field.key}
                    value={String(value ?? "")}
                  />
                )}
                {row && field.immutable && (
                  <small>Trường định danh được giữ nguyên.</small>
                )}
              </label>
            );
          })}
        </div>
        <div className="dialog-actions">
          <button type="button" disabled={busy} onClick={close}>
            Hủy
          </button>
          <button className="primary" disabled={busy || lookupUnavailable}>
            {busy ? "Đang lưu…" : "Lưu thay đổi"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
