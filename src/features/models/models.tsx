"use client";
import { useState } from "react";
import type {
  ForecastBasin,
  ForecastLocation,
  FlowForecast,
} from "@/lib/contracts";
import { label, time } from "@/lib/client-api";
import { safeReference } from "@/lib/policy";
import { Dialog } from "@/components/dialog";
import {
  Heading,
  Notice,
  Badge,
  ResourceState,
  useResource,
  normalize,
} from "@/components/ui";
import {
  forecastNumber as number,
  forecastDate as dateLabel,
  supportsDirectFlow as supported,
} from "./forecast-format";
function ForecastDetail({
  location,
  onClose,
}: {
  location: ForecastLocation;
  onClose: () => void;
}) {
  const [version, setVersion] = useState(0);
  const available = supported(location);
  const resource = useResource<FlowForecast>(
      available ? "flow-forecasts/" + location.code : null,
      version,
    ),
    data = resource.data;
  const invalid =
    data &&
    (data.stationCode !== location.code ||
      data.basinCode !== location.basinCode ||
      data.dischargeUnit !== "m3/s" ||
      data.dayBasis !== "GMT_PROVIDER_DAILY_LABEL" ||
      data.isOfficialFloodWarning !== false ||
      (data.dailyForecasts !== null &&
        (!Array.isArray(data.dailyForecasts) ||
          data.dailyForecasts.some(
            (d) => !Number.isFinite(d.dischargeM3s) || d.dischargeM3s < 0,
          ))));
  return (
    <Dialog title={"Dự báo · " + location.name} onClose={onClose}>
      <p>
        {location.code} · <Badge>{label(location.status)}</Badge>
      </p>
      <Notice>
        Dự báo lưu lượng mô hình theo m³/s. Đây không phải mực nước quan trắc
        hoặc cấp báo động lũ chính thức.
      </Notice>
      {!available ? (
        <Notice>
          Điểm này chưa có khả năng GloFAS Direct đang khả dụng. Trạng thái
          lưới: {label(location.gridVerificationStatus)}; ngưỡng:{" "}
          {label(location.thresholdStatus)}.
        </Notice>
      ) : resource.loading || resource.error || !data || invalid ? (
        <ResourceState
          loading={resource.loading}
          error={
            resource.error ||
            (invalid
              ? new Error(
                  "Dữ liệu dự báo không khớp điểm hoặc contract hiện tại.",
                )
              : undefined)
          }
          retry={() => setVersion((v) => v + 1)}
        />
      ) : (
        <>
          {data.dataQuality?.isStale && (
            <Notice tone="error">
              Đang hiển thị dữ liệu cũ. Lấy thành công lần cuối:{" "}
              {time(data.fetchedAt)}.
            </Notice>
          )}
          <p>Chất lượng: {label(data.dataQuality?.status)}</p>
          {!!(
            data.limitations?.length || data.dataQuality?.limitations?.length
          ) && (
            <Notice>
              <strong>Giới hạn dữ liệu</strong>
              <ul>
                {Array.from(
                  new Set([
                    ...(data.limitations ?? []),
                    ...(data.dataQuality?.limitations ?? []),
                  ]),
                ).map((item) => (
                  <li key={item}>{label(item)}</li>
                ))}
              </ul>
            </Notice>
          )}
          {data.summary && (
            <section className="surface padded">
              <h3>Tổng quan</h3>
              <p>{data.summary.summaryMessage}</p>
              <div className="flow-summary">
                <div>
                  <small>Lưu lượng đỉnh</small>
                  <strong>{number(data.summary.peakDischargeM3s)} m³/s</strong>
                </div>
                <div>
                  <small>Ngày đạt đỉnh · UTC</small>
                  <strong>{dateLabel(data.summary.peakDateUtc)}</strong>
                </div>
              </div>
            </section>
          )}
          <h3>Dự báo theo ngày · UTC</h3>
          {!data.dailyForecasts?.length ? (
            <p>Chưa có dữ liệu theo ngày.</p>
          ) : (
            <div className="table-wrap">
              <table className="responsive-table">
                <thead>
                  <tr>
                    <th>Ngày UTC</th>
                    <th>Lưu lượng m³/s</th>
                    <th>Tín hiệu tham chiếu</th>
                  </tr>
                </thead>
                <tbody>
                  {data.dailyForecasts.map((day) => (
                    <tr key={day.targetDateUtc}>
                      <td data-label="Ngày UTC">
                        {dateLabel(day.targetDateUtc)}
                      </td>
                      <td data-label="Lưu lượng">{number(day.dischargeM3s)}</td>
                      <td data-label="Tín hiệu">{day.flowSignalLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <h3>Nguồn và thời gian</h3>
          <p>
            {label(data.source)} · {data.modelVersion}
            <br />
            Lấy dữ liệu: {time(data.fetchedAt)}
          </p>
          {safeReference(data.sourceUrl) && (
            <a
              href={safeReference(data.sourceUrl)!}
              target="_blank"
              rel="noopener noreferrer"
            >
              Tài liệu nguồn dự báo
            </a>
          )}
          <p className="small muted">
            Các ngày dự báo giữ theo UTC. Thời gian lấy dữ liệu hiển thị theo
            giờ Việt Nam.
          </p>
          <button
            disabled={resource.loading}
            onClick={() => setVersion((v) => v + 1)}
          >
            Tải lại dự báo
          </button>
        </>
      )}
      <h3>Ngưỡng phân vị tham chiếu · m³/s</h3>
      <dl>
        <dt>P90</dt>
        <dd>{number(location.reference?.p90M3s)}</dd>
        <dt>P95</dt>
        <dd>{number(location.reference?.p95M3s)}</dd>
        <dt>P99</dt>
        <dd>{number(location.reference?.p99M3s)}</dd>
      </dl>
    </Dialog>
  );
}
export function Models() {
  const [basin, setBasin] = useState(""),
    [status, setStatus] = useState(""),
    [query, setQuery] = useState(""),
    [version, setVersion] = useState(0),
    [selected, setSelected] = useState<ForecastLocation | null>(null);
  const basins = useResource<ForecastBasin[]>("river-basins", version);
  const params = new URLSearchParams();
  if (basin) params.set("basinCode", basin);
  if (status) params.set("status", status);
  const locations = useResource<ForecastLocation[]>(
    "forecast-locations?" + params,
    version,
  );
  const rows = locations.data?.filter((p) =>
    normalize(p.name + " " + p.code).includes(normalize(query)),
  );
  return (
    <>
      <Heading
        title="Dự báo GloFAS"
        description="Tra cứu danh mục điểm, ngưỡng tham chiếu và dự báo lưu lượng từ backend"
      />
      <Notice>
        Danh mục và ngưỡng tham chiếu do backend quản lý. Web tra cứu dự báo
        GloFAS hiện hành; luồng model Văn Úc cũ đã được thay thế.
      </Notice>
      <div className="filters">
        <label className="grow">
          Tìm tên hoặc mã điểm
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nông Sơn, nong_son…"
          />
        </label>
        <label>
          Lưu vực
          <select
            value={basin}
            onChange={(e) => setBasin(e.target.value)}
            disabled={basins.loading || !!basins.error}
          >
            <option value="">Tất cả</option>
            {basins.data?.map((b) => (
              <option key={b.code} value={b.code}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Trạng thái
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Tất cả</option>
            {[
              "ACTIVE",
              "PENDING_VERIFICATION",
              "DRAFT",
              "PROBING",
              "UNSUPPORTED",
              "DISABLED",
            ].map((s) => (
              <option key={s} value={s}>
                {label(s)}
              </option>
            ))}
          </select>
        </label>
        <button
          disabled={locations.loading}
          onClick={() => setVersion((v) => v + 1)}
        >
          Tải lại
        </button>
      </div>
      {basins.error && (
        <Notice tone="error">
          Chưa tải được bộ lọc lưu vực. Bạn vẫn có thể xem danh sách điểm.
        </Notice>
      )}
      <section className="surface">
        {locations.loading || locations.error || !rows?.length ? (
          <ResourceState
            loading={locations.loading}
            error={locations.error}
            retry={() => setVersion((v) => v + 1)}
            empty="Không có điểm dự báo phù hợp"
          />
        ) : (
          <div className="table-wrap">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th>Điểm dự báo</th>
                  <th>Lưu vực / Nhánh</th>
                  <th>Nguồn / Mô hình</th>
                  <th>Trạng thái</th>
                  <th>Lưới / Ngưỡng</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((point) => (
                  <tr key={point.code}>
                    <td data-label="Điểm">
                      {point.name}
                      <small>{point.code}</small>
                    </td>
                    <td data-label="Lưu vực">
                      {basins.data?.find((b) => b.code === point.basinCode)
                        ?.name ?? point.basinCode}
                      <small>{point.riverBranchCode}</small>
                    </td>
                    <td data-label="Nguồn">
                      {point.provider}
                      <small>{point.modelVersion}</small>
                    </td>
                    <td data-label="Trạng thái">
                      <Badge tone={supported(point) ? "success" : ""}>
                        {label(point.status)}
                      </Badge>
                    </td>
                    <td data-label="Lưới / Ngưỡng">
                      {label(point.gridVerificationStatus)}
                      <small>{label(point.thresholdStatus)}</small>
                    </td>
                    <td>
                      <button onClick={() => setSelected(point)}>
                        {supported(point) ? "Xem dự báo" : "Thông tin"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {selected && (
        <ForecastDetail
          key={selected.code}
          location={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
