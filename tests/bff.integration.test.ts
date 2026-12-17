import { test } from "node:test";
import assert from "node:assert/strict";
const base = process.env.ADMIN_TEST_URL;
test(
  "real Next BFF checks login, role, cookie, CSRF, proxy and conflicting decisions",
  { skip: !base },
  async () => {
    const origin = base!;
    const get = (path: string, cookie?: string) =>
      fetch(origin + path, {
        headers: cookie ? { cookie } : undefined,
        redirect: "manual",
      });
    const post = (
      path: string,
      body: unknown,
      cookie?: string,
      source = origin,
    ) =>
      fetch(origin + path, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: source,
          ...(cookie ? { cookie } : {}),
        },
        body: JSON.stringify(body),
        redirect: "manual",
      });
    assert.equal((await get("/api/auth/me")).status, 401);
    assert.equal((await get("/api/backend/admin/catalog/areas")).status, 401);
    assert.equal((await get("/api/backend/auth/register")).status, 404);
    assert.equal(
      (
        await post(
          "/api/auth/login",
          { email: "admin@example.test", password: "fixture-password" },
          undefined,
          "http://evil.test",
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await post("/api/auth/login", {
          email: "user@example.test",
          password: "fixture-password",
        })
      ).status,
      403,
    );
    assert.equal(
      (
        await post("/api/auth/login", {
          email: "admin@example.test",
          password: "wrong",
        })
      ).status,
      401,
    );
    const login = await post("/api/auth/login", {
      email: "admin@example.test",
      password: "fixture-password",
    });
    assert.equal(login.status, 200);
    const json = await login.json();
    assert.equal(json.user.role, "ADMIN");
    assert.equal(json.accessToken, undefined);
    const setCookie = login.headers.get("set-cookie")!;
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=strict/i);
    const cookie = setCookie.split(";")[0];
    assert.equal((await get("/api/auth/me", cookie)).status, 200);
    const areas = await get("/api/backend/admin/catalog/areas", cookie);
    assert.equal(areas.status, 200);
    assert.match(areas.headers.get("cache-control")!, /no-store/);
    assert.equal((await areas.json()).length, 2);
    const create = await post(
      "/api/backend/admin/catalog/basins",
      { code: "fixture_basin", name: "Hệ thống kiểm thử", isActive: true },
      cookie,
    );
    assert.equal(create.status, 201);
    const created = await create.json();
    assert.equal(created.code, "fixture_basin");
    const put = await fetch(
      origin + "/api/backend/admin/catalog/areas/4/weather-location",
      {
        method: "PUT",
        headers: { cookie, Origin: origin, "Content-Type": "application/json" },
        body: JSON.stringify({ latitude: 0, longitude: 0 }),
      },
    );
    assert.equal(put.status, 200);
    const located = await put.json();
    assert.equal(located.weatherLatitude, 0);
    assert.equal(located.weatherLongitude, 0);
    assert.equal(
      (
        await post(
          "/api/backend/admin/posts/101/approve",
          {},
          cookie,
          "http://evil.test",
        )
      ).status,
      403,
    );
    assert.equal(
      (
        await post(
          "/api/backend/admin/stations/1/models/register-van-uc",
          {},
          cookie,
        )
      ).status,
      404,
    );
    const queue = await (
      await get(
        "/api/backend/admin/moderation/queue?kind=post&page=1&pageSize=20",
        cookie,
      )
    ).json();
    assert.equal(queue.items[0].id, 101);
    // Gợi ý AI đi qua BFF: cần phiên, đúng hình dạng JSON, và POST cần cùng nguồn gốc.
    assert.equal(
      (
        await get(
          "/api/backend/admin/moderation/queue/assessed?kind=post&page=1&pageSize=20",
        )
      ).status,
      401,
    );
    const assessed = await (
      await get(
        "/api/backend/admin/moderation/queue/assessed?kind=post&page=1&pageSize=20&sort=risk",
        cookie,
      )
    ).json();
    assert.equal(assessed.items[0].item.id, 101);
    assert.equal(assessed.items[0].assessment.suggestion, "LIKELY_OK");
    assert.equal(assessed.items[0].verificationLevel, "MEDIUM");
    assert.equal(assessed.items[0].dataCheck.status, "NOT_SUPPORTED_BY_DATA");
    const aiPost = (text: string, source = origin) =>
      post("/api/backend/admin/moderation/assess", { text }, cookie, source);
    assert.equal((await aiPost("Mày ngu lắm")).status, 200);
    assert.equal(
      (await (await aiPost("Mày ngu lắm")).json()).suggestion,
      "REVIEW_HIGH",
    );
    assert.equal((await aiPost("x", "http://evil.test")).status, 403);
    assert.equal((await aiPost("__ai_down__")).status, 503);
    assert.equal(
      (
        await get("/api/backend/admin/moderation/assess", cookie)
      ).status,
      404,
    );
    // Mutates fixture data only, never the user's database.
    assert.equal(
      (
        await post(
          "/api/backend/admin/posts/101/reject",
          { reason: "Kiểm thử" },
          cookie,
        )
      ).status,
      204,
    );
    assert.equal(
      (await post("/api/backend/admin/posts/101/approve", {}, cookie)).status,
      409,
    );

    const mutate = (
      method: string,
      path: string,
      body: unknown,
      source = origin,
    ) =>
      fetch(origin + "/api/backend/" + path, {
        method,
        headers: { cookie, Origin: source, "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
        redirect: "manual",
      });
    const members = await get(
      "/api/backend/admin/users?role=USER&status=ACTIVE&search=member",
      cookie,
    );
    assert.equal(members.status, 200);
    const membersPage = await members.json();
    assert.equal(membersPage.items[0].id, 7);
    assert.equal((await get("/api/backend/admin/users/7", cookie)).status, 200);
    assert.equal(
      (
        await mutate(
          "PATCH",
          "admin/users/7/status",
          { locked: true },
          "http://evil.test",
        )
      ).status,
      403,
    );
    const locked = await mutate("PATCH", "admin/users/7/status", {
      locked: true,
    });
    assert.equal(locked.status, 200);
    assert.equal((await locked.json()).status, "LOCKED");
    assert.equal(
      (await mutate("PATCH", "admin/users/1/status", { locked: true })).status,
      404,
    );
    assert.equal(
      (await mutate("PATCH", "admin/users/7/status", { locked: false })).status,
      200,
    );
    assert.equal(
      (await mutate("PUT", "admin/areas/4/moderators/7", undefined)).status,
      204,
    );
    const assigned = await (
      await get("/api/backend/admin/areas/4/moderators", cookie)
    ).json();
    assert.equal(assigned[0].userId, 7);
    assert.equal(
      (
        await mutate(
          "DELETE",
          "admin/areas/4/moderators/7",
          undefined,
          "http://evil.test",
        )
      ).status,
      403,
    );
    assert.equal(
      (await mutate("DELETE", "admin/areas/4/moderators/7", undefined)).status,
      204,
    );
    assert.deepEqual(
      await (await get("/api/backend/admin/areas/4/moderators", cookie)).json(),
      [],
    );
    assert.equal(
      (
        await mutate("POST", "admin/content-reports/91/resolve", {
          resolution: "RESOLVED",
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await mutate("POST", "admin/content-reports/91/resolve", {
          resolution: "RESOLVED",
          reason: "Đã kiểm tra trong fixture",
        })
      ).status,
      204,
    );
    assert.equal(
      (
        await mutate("POST", "admin/content-reports/91/resolve", {
          resolution: "RESOLVED",
          reason: "Lặp lại",
        })
      ).status,
      409,
    );
    const reportHistory = await (
      await get(
        "/api/backend/admin/content-reports/history?resolution=RESOLVED",
        cookie,
      )
    ).json();
    assert.equal(
      reportHistory.items[0].resolutionReason,
      "Đã kiểm tra trong fixture",
    );
    assert.equal(
      (
        await mutate("POST", "admin/catalog/branches", {
          code: "new_branch",
          name: "Nhánh kiểm thử",
          basinId: 1,
        })
      ).status,
      201,
    );
    const linked = await mutate(
      "PUT",
      "admin/catalog/stations/1/hydrology-links",
      { riverBranchId: 1, updateSourceId: 2 },
    );
    assert.equal(linked.status, 200);
    assert.equal((await linked.json()).updateSourceId, 2);
    assert.equal(
      (
        await mutate("PUT", "admin/catalog/stations/1/hydrology-links", {
          riverBranchId: null,
          updateSourceId: null,
        })
      ).status,
      200,
    );
    assert.equal(
      (await get("/api/backend/admin/stations/1/models", cookie)).status,
      404,
    );
    assert.equal(
      (await get("/api/backend/admin/catalog/observations", cookie)).status,
      404,
    );
    assert.equal(
      (await get("/api/backend/forecast-locations?status=ACTIVE", cookie))
        .status,
      200,
    );
    const flow = await get("/api/backend/flow-forecasts/nong_son", cookie);
    assert.equal(flow.status, 200);
    assert.equal((await flow.json()).dailyForecasts.length, 8);
    assert.equal(
      (await get("/api/backend/flow-forecasts/kim_long", cookie)).status,
      422,
    );

    assert.equal((await post("/api/auth/logout", {}, cookie)).status, 204);
    assert.equal(
      (await get("/api/backend/admin/catalog/areas", cookie)).status,
      401,
    );
  },
);
