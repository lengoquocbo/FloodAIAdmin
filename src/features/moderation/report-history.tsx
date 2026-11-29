"use client";
import { useState } from "react";
import type { Page, ReportHistory } from "@/lib/contracts";
import { label, time } from "@/lib/client-api";
import { Pagination, ResourceState, useResource } from "@/components/ui";
export function ReportHistoryView() {
  const [page, setPage] = useState(1),
    [resolution, setResolution] = useState(""),
    [version, setVersion] = useState(0);
  const resource = useResource<Page<ReportHistory>>(
    "admin/content-reports/history?page=" +
      page +
      "&pageSize=20" +
      (resolution ? "&resolution=" + resolution : ""),
    version,
  );
  return (
    <>
      <div className="filters">
        <label>
          Kết quả
          <select
            value={resolution}
            onChange={(e) => {
              setResolution(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Tất cả kết quả</option>
            <option value="RESOLVED">Đã xử lý</option>
            <option value="DISMISSED">Đã bác báo cáo</option>
          </select>
        </label>
        <button
          onClick={() => setVersion((v) => v + 1)}
          disabled={resource.loading}
        >
          Tải lại lịch sử
        </button>
      </div>
      <section className="surface">
        {resource.loading || resource.error || !resource.data?.items.length ? (
          <ResourceState
            loading={resource.loading}
            error={resource.error}
            retry={() => setVersion((v) => v + 1)}
            empty="Chưa có báo cáo đã xử lý"
          />
        ) : (
          <div className="table-wrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th>Báo cáo</th>
                  <th>Lý do phản ánh</th>
                  <th>Kết quả / Lý do xử lý</th>
                  <th>Người xử lý</th>
                  <th>Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {resource.data.items.map((row) => (
                  <tr key={row.id}>
                    <td data-label="Báo cáo">
                      #{row.id}
                      <small>
                        {row.commentId !== null
                          ? "Bình luận #" + row.commentId
                          : "Bài viết #" + row.postId}
                      </small>
                    </td>
                    <td data-label="Lý do phản ánh">{row.reportReason}</td>
                    <td data-label="Kết quả">
                      {label(row.resolution)}
                      <small>
                        {row.resolutionReason ?? "Chưa có lý do được ghi nhận"}
                      </small>
                    </td>
                    <td data-label="Người xử lý">
                      {row.resolvedById === null
                        ? "Chưa có thông tin"
                        : "#" + row.resolvedById}
                    </td>
                    <td data-label="Thời gian">{time(row.resolvedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <Pagination
        page={page}
        hasNext={!!resource.data?.hasNextPage}
        busy={resource.loading}
        onPage={setPage}
      />
    </>
  );
}
