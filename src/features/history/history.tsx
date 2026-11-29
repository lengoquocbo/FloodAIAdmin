"use client";
import { useState } from "react";
import type { CatalogRow, Page } from "@/lib/contracts";
import { time, label } from "@/lib/client-api";
import {
  Heading,
  Pagination,
  ResourceState,
  useResource,
} from "@/components/ui";
export function HistoryView() {
  const [kind, setKind] = useState("moderation"),
    [page, setPage] = useState(1),
    [version, setVersion] = useState(0);
  const path =
    kind === "moderation"
      ? "admin/moderation/history"
      : "admin/catalog/actions";
  const { data, error, loading } = useResource<Page<CatalogRow>>(
    path + "?page=" + page + "&pageSize=20",
    version,
  );
  return (
    <>
      <Heading
        title="Nhật ký"
        description="Theo dõi quyết định kiểm duyệt và thay đổi danh mục đã được backend ghi nhận"
      >
        <button disabled={loading} onClick={() => setVersion((v) => v + 1)}>
          Tải lại
        </button>
      </Heading>
      <div className="tabs">
        {[
          ["moderation", "Kiểm duyệt"],
          ["catalog", "Danh mục"],
        ].map(([key, label]) => (
          <button
            key={key}
            className={kind === key ? "active" : ""}
            onClick={() => {
              setKind(key);
              setPage(1);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <section className="surface">
        {loading || error || !data?.items.length ? (
          <ResourceState
            loading={loading}
            error={error}
            retry={() => setVersion((v) => v + 1)}
            empty="Chưa có hoạt động được ghi nhận"
          />
        ) : (
          <div className="table-wrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th>Thao tác</th>
                  <th>Quản trị viên</th>
                  <th>Đối tượng</th>
                  <th>Lý do / mã tài nguyên</th>
                  <th>Thời điểm</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((row) => (
                  <tr key={row.id}>
                    <td data-label="Thao tác">
                      <strong>{label(row.action)}</strong>
                    </td>
                    <td data-label="Quản trị viên">#{row.adminId}</td>
                    <td data-label="Đối tượng">
                      {row.resourceType
                        ? label(row.resourceType)
                        : row.commentId
                          ? "Bình luận #" + row.commentId
                          : "Bài viết #" + row.postId}
                    </td>
                    <td data-label="Chi tiết">
                      {row.reason ||
                        row.resourceKey ||
                        "Không có lý do bổ sung"}
                    </td>
                    <td data-label="Thời điểm">{time(row.createdAt)}</td>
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
  );
}
