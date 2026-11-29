"use client";
import { useState } from "react";
import { Plus, MapPin } from "lucide-react";
import type { CatalogRow, Collection } from "@/lib/contracts";
import {
  Badge,
  Heading,
  Notice,
  ResourceState,
  useResource,
  normalize,
} from "@/components/ui";
import { label } from "@/lib/client-api";
import { safeReference } from "@/lib/policy";
import { CatalogEditor } from "./editor";
import { Moderators } from "./moderators";
import { StationLinks } from "./station-links";
import { catalogConfig } from "./config";
export function Catalog({ sources = false }: { sources?: boolean }) {
  const [moderatorArea, setModeratorArea] = useState<CatalogRow | null>(null),
    [linkStation, setLinkStation] = useState<CatalogRow | null>(null);
  const stations = useResource<CatalogRow[]>(
    sources ? "admin/catalog/stations" : null,
  );
  const [collection, setCollection] = useState<Collection>(
      sources ? "sources" : "areas",
    ),
    [version, setVersion] = useState(0),
    [query, setQuery] = useState(""),
    [editor, setEditor] = useState<{
      row: CatalogRow | null;
      coordinates?: boolean;
    } | null>(null),
    [selected, setSelected] = useState<number | null>(null),
    [message, setMessage] = useState("");
  const { data, error, loading } = useResource<CatalogRow[]>(
      "admin/catalog/" + collection,
      version,
    ),
    config = catalogConfig[collection];
  const rows = data?.filter((row) =>
    normalize(String(row.name) + " " + String(row.code || "")).includes(
      normalize(query),
    ),
  );
  const detail = data?.find((row) => row.id === selected);
  return (
    <>
      <Heading
        title={sources ? "Nguồn dữ liệu" : "Danh mục"}
        description={
          sources
            ? "Cấu hình nguồn cung cấp thời tiết và dữ liệu thủy văn"
            : "Quản lý khu vực, hệ thống sông, trạm quan trắc và thông số đo"
        }
      >
        <button className="primary" onClick={() => setEditor({ row: null })}>
          <Plus size={18} />
          {sources ? "Thêm nguồn" : "Thêm bản ghi"}
        </button>
      </Heading>
      {!sources && (
        <div className="tabs" role="tablist" aria-label="Nhóm danh mục">
          {(
            [
              "areas",
              "basins",
              "branches",
              "stations",
              "metrics",
            ] as Collection[]
          ).map((key) => (
            <button
              key={key}
              role="tab"
              aria-selected={collection === key}
              className={collection === key ? "active" : ""}
              onClick={() => {
                setCollection(key);
                setSelected(null);
                setQuery("");
                setMessage("");
              }}
            >
              {catalogConfig[key].label}
            </button>
          ))}
        </div>
      )}
      <div className="filters">
        <label className="grow">
          Tìm {config.label.toLowerCase()}
          <input
            placeholder="Nhập tên hoặc mã…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <button disabled={loading} onClick={() => setVersion((v) => v + 1)}>
          Tải lại
        </button>
        <span className="small muted">
          {data ? data.length + " bản ghi" : ""}
        </span>
      </div>
      {message && <Notice tone="success">{message}</Notice>}
      <div className={sources ? "source-grid" : ""}>
        <section className="surface">
          {loading || error || !rows?.length ? (
            <ResourceState
              loading={loading}
              error={error}
              retry={() => setVersion((v) => v + 1)}
              empty="Không có bản ghi phù hợp"
            />
          ) : (
            <div className="table-wrap">
              <table className="responsive-table">
                <thead>
                  <tr>
                    {config.columns.map((col) => (
                      <th key={col.key}>{col.label}</th>
                    ))}
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.id}
                      className={selected === row.id ? "selected" : ""}
                    >
                      {config.columns.map((col) => (
                        <td key={col.key} data-label={col.label}>
                          {typeof row[col.key] === "boolean" ? (
                            <Badge tone={row[col.key] ? "success" : ""}>
                              {col.key === "supportsUpdates"
                                ? row[col.key]
                                  ? "Có cập nhật"
                                  : "Không cập nhật"
                                : row[col.key]
                                  ? "✓ Hoạt động"
                                  : "Đã tắt"}
                            </Badge>
                          ) : row[col.key] === null ||
                            row[col.key] === undefined ? (
                            <span className="muted">Chưa có thông tin</span>
                          ) : (
                            label(row[col.key])
                          )}
                        </td>
                      ))}
                      <td>
                        <div className="row-actions">
                          {sources && (
                            <button onClick={() => setSelected(row.id)}>
                              Chi tiết
                            </button>
                          )}
                          <button onClick={() => setEditor({ row })}>
                            Chỉnh sửa
                          </button>
                          {collection === "areas" && (
                            <button onClick={() => setModeratorArea(row)}>
                              Kiểm duyệt viên
                            </button>
                          )}
                          {collection === "stations" && (
                            <button onClick={() => setLinkStation(row)}>
                              Liên kết thủy văn
                            </button>
                          )}
                          {collection === "areas" && (
                            <button
                              onClick={() =>
                                setEditor({ row, coordinates: true })
                              }
                            >
                              <MapPin size={16} />
                              Tọa độ
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        {sources && (
          <aside className="surface padded">
            <h2>Chi tiết nguồn dữ liệu</h2>
            {detail ? (
              <>
                <h3>{detail.name}</h3>
                <dl>
                  <dt>Loại nguồn</dt>
                  <dd>{label(detail.sourceType)}</dd>
                  <dt>Trạng thái cấu hình</dt>
                  <dd>{label(detail.status)}</dd>
                  <dt>Đường dẫn tham chiếu</dt>
                  <dd>
                    {safeReference(String(detail.url || "")) ? (
                      <a
                        href={safeReference(String(detail.url))!}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {safeReference(String(detail.url))}
                      </a>
                    ) : (
                      "Chưa có thông tin"
                    )}
                  </dd>
                  <dt>Cơ sở thời gian</dt>
                  <dd>{label(detail.timeBasis)}</dd>
                  <dt>Hỗ trợ cập nhật</dt>
                  <dd>
                    {detail.supportsUpdates === true
                      ? "Có"
                      : detail.supportsUpdates === false
                        ? "Không"
                        : "Chưa có thông tin"}
                  </dd>
                  <dt>Trạm dùng nguồn cập nhật</dt>
                  <dd>
                    {stations.loading
                      ? "Đang tải…"
                      : stations.error
                        ? "Chưa tải được liên kết"
                        : stations.data
                            ?.filter((s) => s.updateSourceId === detail.id)
                            .map((s) => String(s.name))
                            .join(", ") || "Chưa có trạm liên kết"}
                  </dd>
                  <dt>Nạp thành công gần nhất</dt>
                  <dd>Chưa có thông tin</dd>
                  <dt>Trạm / thông số bao phủ</dt>
                  <dd>
                    Chỉ xác định được trạm qua liên kết nguồn cập nhật; chưa có
                    danh mục thông số bao phủ.
                  </dd>
                  <dt>Chu kỳ cập nhật</dt>
                  <dd>Chưa có thông tin</dd>
                </dl>
                <Notice>
                  Trạng thái cấu hình không xác nhận kết nối hoạt động. Thời
                  điểm nhập tệp khác thời điểm quan trắc.
                </Notice>
              </>
            ) : (
              <p className="muted">
                Chọn “Chi tiết” trên một nguồn để xem cấu hình.
              </p>
            )}
          </aside>
        )}
      </div>
      {moderatorArea && (
        <Moderators
          key={moderatorArea.id}
          area={moderatorArea}
          onClose={() => setModeratorArea(null)}
        />
      )}
      {linkStation && (
        <StationLinks
          key={linkStation.id}
          station={linkStation}
          onClose={() => setLinkStation(null)}
          onSaved={() => {
            setLinkStation(null);
            setVersion((v) => v + 1);
            setMessage("Đã lưu liên kết thủy văn của trạm.");
          }}
        />
      )}
      {editor && (
        <CatalogEditor
          collection={collection}
          row={editor.row}
          coordinates={editor.coordinates}
          onClose={() => setEditor(null)}
          onSaved={() => {
            setEditor(null);
            setMessage(
              "Đã lưu thay đổi. Backend ghi nhận thao tác trong nhật ký danh mục.",
            );
            setVersion((v) => v + 1);
          }}
        />
      )}
    </>
  );
}
