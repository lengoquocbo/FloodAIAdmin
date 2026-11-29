"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ImageIcon, RefreshCw, Clock3 } from "lucide-react";
import {
  Heading,
  Badge,
  Notice,
  Pagination,
  ResourceState,
  useResource,
  normalize,
} from "@/components/ui";
import type { CatalogRow, Page, QueueItem } from "@/lib/contracts";
export function ModerationQueue() {
  const params = useSearchParams(),
    router = useRouter(),
    kind = params.get("kind") === "comment" ? "comment" : "post",
    page = Math.max(1, Number(params.get("page")) || 1);
  const [version, setVersion] = useState(0),
    [query, setQuery] = useState(params.get("q") || ""),
    [area, setArea] = useState(params.get("area") || "");
  const { data, error, loading } = useResource<Page<QueueItem>>(
    "admin/moderation/queue?kind=" +
      kind +
      "&page=" +
      page +
      "&pageSize=20&unassigned=" +
      (params.get("unassigned") === "true"),
    version,
  );
  const areas = useResource<CatalogRow[]>("admin/catalog/areas");
  const areaName = (id: number) =>
    String(areas.data?.find((a) => a.id === id)?.name || "Khu vực #" + id);
  function navigate(updates: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push("/moderation?" + next);
  }
  const rows = data?.items.filter(
    (row) =>
      (!area || String(row.areaId) === area) &&
      normalize(
        (row.title || "") + " " + row.content + " " + row.author.displayName,
      ).includes(normalize(query)),
  );
  const returnTo = "/moderation?" + params.toString();
  return (
    <>
      <Heading
        title="Hàng chờ kiểm duyệt"
        description="Xem xét nội dung trước khi công khai. Người dùng công cộng chưa thể xem các nội dung đang chờ duyệt."
      >
        <Badge tone="warning">
          <Clock3 size={14} />
          Trạng thái mặc định: Chờ duyệt
        </Badge>
      </Heading>
      <div className="tabs" role="tablist" aria-label="Loại nội dung">
        {[
          ["post", "Bài viết"],
          ["comment", "Bình luận"],
        ].map(([value, label]) => (
          <button
            role="tab"
            aria-selected={kind === value}
            className={kind === value ? "active" : ""}
            key={value}
            onClick={() =>
              navigate({ kind: value, page: "1", q: "", area: "" })
            }
          >
            {label}
          </button>
        ))}
      </div>
      <form
        className="filters"
        onSubmit={(event) => {
          event.preventDefault();
          navigate({ q: query, area });
        }}
      >
        <label className="grow">
          Từ khóa
          <input
            placeholder="Tiêu đề, nội dung hoặc tác giả…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="grow">
          Khu vực
          <select
            value={area}
            onChange={(e) => {
              setArea(e.target.value);
              navigate({ area: e.target.value, q: query });
            }}
          >
            <option value="">Tất cả khu vực</option>
            {areas.data?.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={params.get("unassigned") === "true"}
            onChange={(e) =>
              navigate({
                unassigned: e.target.checked ? "true" : "",
                page: "1",
              })
            }
          />
          Chưa có kiểm duyệt viên phụ trách
        </label>
        <button type="submit">Áp dụng bộ lọc</button>
        <button
          type="button"
          aria-label="Tải lại hàng chờ"
          disabled={loading}
          onClick={() => setVersion((v) => v + 1)}
        >
          <RefreshCw size={18} />
        </button>
        <span className="filter-note">
          Từ khóa và khu vực lọc trong trang đang tải. API chưa hỗ trợ lọc toàn
          bộ hàng chờ hoặc thời gian gửi.
        </span>
      </form>
      {areas.error && (
        <Notice tone="error">
          Chưa tải được tên khu vực. Nội dung vẫn hiển thị với mã khu vực.
        </Notice>
      )}
      <section className="surface">
        {loading || error || !rows?.length ? (
          <ResourceState
            loading={loading}
            error={error}
            retry={() => setVersion((v) => v + 1)}
            empty={
              query || area
                ? "Không có nội dung khớp bộ lọc trên trang này"
                : "Không còn nội dung chờ duyệt"
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th>
                    {kind === "post"
                      ? "Tiêu đề & trích đoạn"
                      : "Bình luận & bài viết liên quan"}
                  </th>
                  <th>Tác giả</th>
                  <th>Khu vực</th>
                  <th>Ảnh</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td data-label="Nội dung">
                      <strong>{row.title || "Bình luận #" + row.id}</strong>
                      <p className="excerpt">{row.content}</p>
                      {row.parentPostId && (
                        <small>Bài viết #{row.parentPostId}</small>
                      )}
                    </td>
                    <td data-label="Tác giả">{row.author.displayName}</td>
                    <td data-label="Khu vực">{areaName(row.areaId)}</td>
                    <td data-label="Ảnh">
                      {row.media.length ? (
                        <span className="inline">
                          <ImageIcon size={16} />
                          Có ảnh ({row.media.length})
                        </span>
                      ) : (
                        "Không có ảnh"
                      )}
                    </td>
                    <td data-label="Trạng thái">
                      <Badge tone="warning">◷ Chờ duyệt</Badge>
                    </td>
                    <td>
                      <Link
                        className="button primary"
                        href={
                          "/moderation/" +
                          kind +
                          "/" +
                          row.id +
                          "?page=" +
                          page +
                          "&returnTo=" +
                          encodeURIComponent(returnTo)
                        }
                      >
                        Xem xét
                      </Link>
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
        onPage={(next) => navigate({ page: String(next), q: query, area })}
      />
    </>
  );
}
