// Isolated RAM-only test backend. Never imported by src and never connects to a DB.
import http from "node:http";
let sequence = 0;
const sessions = new Map();
const users = [
  {
    id: 1,
    email: "admin@example.test",
    displayName: "Quản trị kiểm thử",
    role: "ADMIN",
    status: "ACTIVE",
    createdAt: "2026-11-01T00:00:00Z",
  },
  {
    id: 7,
    email: "member@example.test",
    displayName: "Thành viên kiểm thử",
    role: "USER",
    status: "ACTIVE",
    createdAt: "2026-11-02T00:00:00Z",
  },
  {
    id: 8,
    email: "locked@example.test",
    displayName: "Tài khoản đã khóa",
    role: "USER",
    status: "LOCKED",
    createdAt: "2026-11-03T00:00:00Z",
  },
];
let posts = [
  {
    kind: "POST",
    id: 101,
    parentPostId: null,
    areaId: 4,
    author: { id: 7, displayName: "Tài khoản kiểm thử" },
    title: "Nội dung kiểm thử giao diện — không phải báo cáo thật",
    content: "Bản ghi chỉ phục vụ kiểm tra trong môi trường fixture.",
    media: [],
  },
];
const catalogs = {
  areas: [
    {
      id: 1,
      parentId: null,
      code: "hai_phong",
      name: "Hải Phòng",
      level: "city",
      isActive: true,
      weatherLatitude: 20.86472,
      weatherLongitude: 106.68333,
    },
    {
      id: 4,
      parentId: null,
      code: "da_nang",
      name: "Đà Nẵng",
      level: "city",
      isActive: true,
      weatherLatitude: 16.06778,
      weatherLongitude: 108.22083,
    },
  ],
  basins: [
    {
      id: 1,
      code: "van_uc",
      name: "Văn Úc",
      description: null,
      isActive: true,
    },
  ],
  branches: [
    { id: 1, basinId: 1, code: "nhanh_chinh", name: "Nhánh chính kiểm thử" },
  ],
  stations: [
    {
      id: 1,
      basinId: 1,
      areaId: 1,
      code: "trung_trang",
      name: "Trung Trang",
      type: "RIVER",
      latitude: null,
      longitude: null,
      riverBranchId: 1,
      updateSourceId: null,
    },
  ],
  sources: [
    {
      id: 1,
      name: "Nguồn lịch sử kiểm thử",
      url: "https://example.org/data",
      sourceType: "HISTORICAL",
      status: "ACTIVE",
      timeBasis: "SOURCE_LOCAL_UNVERIFIED",
      supportsUpdates: false,
    },
    {
      id: 2,
      name: "Nguồn cập nhật kiểm thử",
      url: "https://example.org/api",
      sourceType: "API",
      status: "ACTIVE",
      timeBasis: "UTC",
      supportsUpdates: true,
    },
  ],
  metrics: [
    {
      id: 1,
      code: "water_level",
      name: "Mực nước",
      quantityType: "water_level",
    },
  ],
};
const reports = [
  {
    id: 91,
    reporterId: 8,
    postId: 101,
    commentId: null,
    parentPostId: 101,
    content: "Nội dung báo cáo kiểm thử — không phải phản ánh thật",
    contentStatus: "APPROVED",
    contentDeleted: false,
    reason: "Kiểm tra thông tin",
    pendingReporterCount: 1,
  },
];
const history = [],
  reportHistory = [],
  assignments = [],
  requests = [];
const forecastBasins = [
  {
    code: "vu_gia_thu_bon",
    name: "Vu Gia – Thu Bồn (kiểm thử)",
    description: "Danh mục fixture",
    status: "ACTIVE",
    forecastAvailability: "AVAILABLE",
  },
];
const locations = [
  {
    code: "nong_son",
    name: "Nông Sơn · dữ liệu kiểm thử",
    basinCode: "vu_gia_thu_bon",
    riverBranchCode: "thu_bon",
    provider: "OPEN_METEO_GLOFAS",
    modelVersion: "glofas_v4",
    status: "ACTIVE",
    availableCapabilities: ["GLOFAS_DIRECT"],
    gridVerificationStatus: "VERIFIED",
    thresholdStatus: "AVAILABLE",
    reference: { p90M3s: 100, p95M3s: 200, p99M3s: 400 },
  },
  {
    code: "kim_long",
    name: "Điểm chờ xác minh · kiểm thử",
    basinCode: "vu_gia_thu_bon",
    riverBranchCode: "song_huong",
    provider: "OPEN_METEO_GLOFAS",
    modelVersion: "glofas_v4",
    status: "PENDING_VERIFICATION",
    availableCapabilities: [],
    gridVerificationStatus: "UNVERIFIED",
    thresholdStatus: "THRESHOLD_UNAVAILABLE",
    reference: null,
  },
];
const forecast = {
  stationCode: "nong_son",
  stationName: locations[0].name,
  basinCode: "vu_gia_thu_bon",
  source: "Nguồn mô phỏng kiểm thử",
  sourceUrl: "https://open-meteo.com/en/docs/flood-api",
  modelVersion: "glofas_v4",
  dischargeUnit: "m3/s",
  dayBasis: "GMT_PROVIDER_DAILY_LABEL",
  isOfficialFloodWarning: false,
  fetchedAt: "2026-11-29T12:00:00Z",
  dailyForecasts: Array.from({ length: 8 }, (_, i) => ({
    targetDateUtc: new Date(Date.UTC(2026, 10, 29 + i))
      .toISOString()
      .slice(0, 10),
    dischargeM3s: 150 + i,
    flowSignalLabel: "Dữ liệu kiểm thử",
  })),
  summary: {
    summaryMessage: "Dự báo kiểm thử — không phải số liệu thật",
    peakDischargeM3s: 157,
    peakDateUtc: "2026-12-06",
    trend: "STABLE",
  },
  dataQuality: { status: "VALID", isStale: false, limitations: [] },
  limitations: [],
};
// Gợi ý AI giả cho fixture (cùng hình dạng JSON camelCase của backend). Không phải kết quả mô hình thật.
function assess(text) {
  const abusive = /ngu|chửi/i.test(text);
  return {
    suggestion: abusive ? "REVIEW_HIGH" : "LIKELY_OK",
    scores: { toxic: abusive ? 0.95 : 0.01, abusive: abusive ? 0.99 : 0.02, spam: 0 },
    reasons: abusive ? ["ngôn từ xúc phạm"] : [],
    modelVersion: "fixture-v1",
    verification: { score: 0.4, level: "MEDIUM", signals: ["kêu gọi chia sẻ dây chuyền (chia se gap)"], styleScore: null },
    priority: abusive ? 0 : 2,
  };
}
function page(items, url) {
  const n = Number(url.searchParams.get("page") || 1),
    size = Number(url.searchParams.get("pageSize") || 20);
  return {
    page: n,
    pageSize: size,
    hasNextPage: items.length > n * size,
    items: items.slice((n - 1) * size, n * size),
  };
}
http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1:5391"),
      path = url.pathname;
    const send = (status, data) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(data === undefined ? "" : JSON.stringify(data));
    };
    let text = "";
    for await (const chunk of req) text += chunk;
    let body;
    try {
      body = text ? JSON.parse(text) : {};
    } catch {
      return send(400, {});
    }
    if (path === "/__stats") return send(200, requests);
    if (!path.includes("/auth/") && req.method !== "GET")
      requests.push({ path, method: req.method, body });
    if (path === "/api/v1/auth/login") {
      if (body.password !== "fixture-password") return send(401, {});
      const user = body.email === "user@example.test" ? users[1] : users[0];
      const token = "fixture-token-" + ++sequence;
      sessions.set(token, user);
      return send(200, {
        accessToken: token,
        tokenType: "Bearer",
        expiresAt: new Date(Date.now() + 3600000).toISOString(),
        user,
      });
    }
    if (path === "/api/v1/river-basins") return send(200, forecastBasins);
    if (path === "/api/v1/forecast-locations")
      return send(
        200,
        locations.filter(
          (p) =>
            (!url.searchParams.get("basinCode") ||
              p.basinCode === url.searchParams.get("basinCode")) &&
            (!url.searchParams.get("status") ||
              p.status === url.searchParams.get("status")),
        ),
      );
    if (path === "/api/v1/flow-forecasts/nong_son") return send(200, forecast);
    if (path === "/api/v1/flow-forecasts/kim_long") return send(422, {});
    const token = (req.headers.authorization || "").replace("Bearer ", ""),
      user = sessions.get(token);
    if (!user || user.status !== "ACTIVE") return send(401, {});
    if (path === "/api/v1/auth/logout") {
      sessions.delete(token);
      return send(204);
    }
    if (path === "/api/v1/me") return send(200, user);
    if (user.role !== "ADMIN") return send(403, {});
    if (path === "/api/v1/admin/users" && req.method === "GET") {
      const q = (url.searchParams.get("search") || "").toLowerCase();
      return send(
        200,
        page(
          users.filter(
            (u) =>
              (!url.searchParams.get("role") ||
                u.role === url.searchParams.get("role")) &&
              (!url.searchParams.get("status") ||
                u.status === url.searchParams.get("status")) &&
              `${u.email} ${u.displayName}`.toLowerCase().includes(q),
          ),
          url,
        ),
      );
    }
    const userMatch = path.match(/^\/api\/v1\/admin\/users\/(\d+)(\/status)?$/);
    if (userMatch) {
      const target = users.find((u) => u.id === Number(userMatch[1]));
      if (!target) return send(404, {});
      if (!userMatch[2] && req.method === "GET") return send(200, target);
      if (userMatch[2] && req.method === "PATCH") {
        if (target.role !== "USER") return send(404, {});
        if (typeof body.locked !== "boolean") return send(400, {});
        target.status = body.locked ? "LOCKED" : "ACTIVE";
        if (body.locked)
          for (const [key, value] of sessions)
            if (value.id === target.id) sessions.delete(key);
        return send(200, target);
      }
    }
    const moderator = path.match(
      /^\/api\/v1\/admin\/areas\/(\d+)\/moderators(?:\/(\d+))?$/,
    );
    if (moderator) {
      const areaId = Number(moderator[1]),
        userId = Number(moderator[2]),
        area = catalogs.areas.find((a) => a.id === areaId);
      if (!area) return send(404, {});
      if (req.method === "GET" && !moderator[2])
        return send(
          200,
          assignments.filter((a) => a.areaId === areaId),
        );
      if (req.method === "PUT" && moderator[2]) {
        const target = users.find((u) => u.id === userId);
        if (
          !area.isActive ||
          !target ||
          target.role !== "USER" ||
          target.status !== "ACTIVE"
        )
          return send(404, {});
        if (
          !assignments.some((a) => a.areaId === areaId && a.userId === userId)
        )
          assignments.push({
            areaId,
            userId,
            displayName: target.displayName,
            assignedById: 1,
            assignedAt: new Date().toISOString(),
          });
        return send(204);
      }
      if (req.method === "DELETE" && moderator[2]) {
        const i = assignments.findIndex(
          (a) => a.areaId === areaId && a.userId === userId,
        );
        if (i >= 0) assignments.splice(i, 1);
        return send(204);
      }
    }
    if (path === "/api/v1/admin/moderation/queue")
      return send(
        200,
        page(url.searchParams.get("kind") === "comment" ? [] : posts, url),
      );
    if (path === "/api/v1/admin/moderation/queue/assessed")
      return send(
        200,
        page(
          (url.searchParams.get("kind") === "comment" ? [] : posts).map(
            (item) => ({
              item,
              assessment: assess(item.content),
              dataCheck: {
                status: "NOT_SUPPORTED_BY_DATA",
                summary: "Dữ liệu kiểm thử — không phải đối chiếu thật.",
                evidence: ["Mưa cả ngày hôm nay (mô hình): 0 mm"],
              },
              verificationLevel: "MEDIUM",
            }),
          ),
          url,
        ),
      );
    if (path === "/api/v1/admin/moderation/assess" && req.method === "POST") {
      if (String(body.text || "").includes("__ai_down__")) return send(503);
      return send(200, assess(String(body.text || "")));
    }
    if (path === "/api/v1/admin/moderation/history")
      return send(200, page(history, url));
    if (path === "/api/v1/admin/content-reports")
      return send(200, page(reports, url));
    if (path === "/api/v1/admin/content-reports/history")
      return send(
        200,
        page(
          reportHistory.filter(
            (r) =>
              !url.searchParams.get("resolution") ||
              r.resolution === url.searchParams.get("resolution"),
          ),
          url,
        ),
      );
    const resolve = path.match(
      /^\/api\/v1\/admin\/content-reports\/(\d+)\/resolve$/,
    );
    if (resolve && req.method === "POST") {
      if (
        !body.reason?.trim() ||
        body.reason.trim().length > 1000 ||
        !["RESOLVED", "DISMISSED"].includes(body.resolution)
      )
        return send(400, {});
      const i = reports.findIndex((r) => r.id === Number(resolve[1]));
      if (i < 0) return send(409, {});
      const item = reports.splice(i, 1)[0];
      reportHistory.unshift({
        ...item,
        reportReason: item.reason,
        resolution: body.resolution,
        resolutionReason: body.reason.trim(),
        resolvedById: 1,
        resolvedAt: new Date().toISOString(),
      });
      return send(204);
    }
    if (path === "/api/v1/admin/catalog/actions")
      return send(200, page([], url));
    const links = path.match(
      /^\/api\/v1\/admin\/catalog\/stations\/(\d+)\/hydrology-links$/,
    );
    if (links && req.method === "PUT") {
      const station = catalogs.stations.find((s) => s.id === Number(links[1]));
      if (!station) return send(404, {});
      if (
        !Object.hasOwn(body, "riverBranchId") ||
        !Object.hasOwn(body, "updateSourceId")
      )
        return send(400, {});
      if (
        body.riverBranchId !== null &&
        !catalogs.branches.some(
          (b) => b.id === body.riverBranchId && b.basinId === station.basinId,
        )
      )
        return send(400, {});
      if (
        body.updateSourceId !== null &&
        !catalogs.sources.some(
          (s) =>
            s.id === body.updateSourceId &&
            s.status === "ACTIVE" &&
            s.supportsUpdates,
        )
      )
        return send(400, {});
      Object.assign(station, body);
      return send(200, station);
    }
    const catalog = path.match(
      /^\/api\/v1\/admin\/catalog\/(areas|basins|branches|stations|sources|metrics)$/,
    );
    if (catalog && req.method === "GET") return send(200, catalogs[catalog[1]]);
    if (catalog && req.method === "POST") {
      const records = catalogs[catalog[1]];
      if (!body.name || records.some((r) => body.code && r.code === body.code))
        return send(409, {});
      const row = { id: Math.max(0, ...records.map((r) => r.id)) + 1, ...body };
      if (catalog[1] === "sources") {
        row.status = body.isActive ? "ACTIVE" : "INACTIVE";
        row.timeBasis = body.timeBasis ?? "SOURCE_LOCAL_UNVERIFIED";
        row.supportsUpdates = body.supportsUpdates ?? false;
      }
      records.push(row);
      return send(201, row);
    }
    const updated = path.match(
      /^\/api\/v1\/admin\/catalog\/(areas|basins|branches|stations|sources|metrics)\/(\d+)(\/weather-location)?$/,
    );
    if (updated && req.method === "PUT") {
      const row = catalogs[updated[1]].find((r) => r.id === Number(updated[2]));
      if (!row) return send(404, {});
      if (updated[3]) {
        if ((body.latitude === null) !== (body.longitude === null))
          return send(400, {});
        row.weatherLatitude = body.latitude;
        row.weatherLongitude = body.longitude;
      } else {
        Object.assign(row, body);
        if (updated[1] === "sources")
          row.status = body.isActive ? "ACTIVE" : "INACTIVE";
      }
      return send(200, row);
    }
    const decision = path.match(
      /^\/api\/v1\/admin\/posts\/(\d+)\/(approve|reject)$/,
    );
    if (decision && req.method === "POST") {
      const item = posts.find((p) => p.id === Number(decision[1]));
      if (!item) return send(409, {});
      if (decision[2] === "reject" && !body.reason?.trim())
        return send(400, {});
      posts = posts.filter((p) => p !== item);
      history.unshift({
        id: history.length + 1,
        adminId: 1,
        postId: item.id,
        commentId: null,
        action: decision[2].toUpperCase(),
        reason: body.reason || null,
        createdAt: new Date().toISOString(),
      });
      return send(204);
    }
    return send(404, {});
  })
  .listen(5391, "127.0.0.1", () =>
    console.log("Fixture backend only: http://127.0.0.1:5391"),
  );
