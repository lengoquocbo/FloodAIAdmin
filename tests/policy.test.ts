import { test } from "node:test";
import assert from "node:assert/strict";
import { allowedBackend, sameOrigin, safeReference } from "../src/lib/policy";
test("proxy allowlist permits exact supported routes only", () => {
  assert.equal(allowedBackend("GET", "admin/moderation/queue"), true);
  assert.equal(allowedBackend("POST", "admin/posts/12/reject"), true);
  assert.equal(
    allowedBackend("PUT", "admin/catalog/areas/4/weather-location"),
    true,
  );
  for (const path of [
    "auth/register",
    "auth/login",
    "me",
    "admin/users/0",
    "admin/catalog/observations",
    "admin/stations/1/models",
    "admin/stations/1/thresholds",
    "admin/../auth/login",
    "admin/catalog/areas%2f..",
    "admin/catalog/areas/1/",
    "https://evil.test",
    "posts/1/media/1/extra",
  ])
    assert.equal(allowedBackend("GET", path), false, path);
  assert.equal(allowedBackend("DELETE", "admin/catalog/areas/1"), false);
  assert.equal(
    allowedBackend("POST", "admin/stations/1/models/register-van-uc"),
    false,
  );
  assert.equal(allowedBackend("GET", "posts/1/media/2"), true);
});
test("mutations require an exact origin", () => {
  assert.equal(
    sameOrigin(
      new Request("http://localhost:3000/api", {
        headers: { origin: "http://localhost:3000" },
      }),
    ),
    true,
  );
  assert.equal(
    sameOrigin(
      new Request("http://localhost:3000/api", {
        headers: { origin: "http://evil.test" },
      }),
    ),
    false,
  );
  assert.equal(sameOrigin(new Request("http://localhost:3000/api")), false);
});
test("reference links reject scripts and strip credentials and query secrets", () => {
  assert.equal(safeReference("javascript:alert(1)"), null);
  assert.equal(
    safeReference(
      "https://user:password@example.org/data?token=secret#private",
    ),
    "https://example.org/data",
  );
  assert.equal(safeReference(null), null);
});

test("new admin routes accept only supported methods and scoped identifiers", () => {
  for (const [method, path] of [
    ["GET", "admin/users"],
    ["GET", "admin/users/7"],
    ["PATCH", "admin/users/7/status"],
    ["GET", "admin/areas/4/moderators"],
    ["PUT", "admin/areas/4/moderators/7"],
    ["DELETE", "admin/areas/4/moderators/7"],
    ["GET", "admin/content-reports/history"],
    ["POST", "admin/catalog/branches"],
    ["PUT", "admin/catalog/stations/1/hydrology-links"],
    ["GET", "forecast-locations"],
    ["GET", "flow-forecasts/nong_son"],
    ["GET", "river-basins/vu_gia_thu_bon/flow-summary"],
  ]) {
    assert.equal(allowedBackend(method, path), true, method + " " + path);
  }
  for (const [method, path] of [
    ["POST", "admin/users"],
    ["DELETE", "admin/users/7"],
    ["PATCH", "admin/users/7/role"],
    ["PUT", "admin/areas/0/moderators/7"],
    ["DELETE", "admin/areas/4/moderators/0"],
    ["POST", "flow-forecasts/nong_son"],
    ["GET", "flow-forecasts/../auth"],
    ["GET", "flow-forecasts/nong_son?secret=1"],
    ["DELETE", "admin/catalog/branches/1"],
  ]) {
    assert.equal(allowedBackend(method, path), false, method + " " + path);
  }
});

test("AI moderation routes are allowed with the exact method only", () => {
  assert.equal(
    allowedBackend("GET", "admin/moderation/queue/assessed"),
    true,
  );
  assert.equal(allowedBackend("POST", "admin/moderation/assess"), true);
  for (const [method, path] of [
    ["POST", "admin/moderation/queue/assessed"],
    ["GET", "admin/moderation/assess"],
    ["PUT", "admin/moderation/assess"],
    ["DELETE", "admin/moderation/assess"],
    ["GET", "admin/moderation/queue/assessed/"],
    ["GET", "admin/moderation/queue/assessed/1"],
    ["GET", "admin/moderation/queue/assess"],
    ["GET", "admin/moderation/queue/../assessed"],
    ["GET", "admin/moderation/queue/%61ssessed"],
    ["POST", "admin/moderation/assess/1"],
    ["POST", "admin/moderation/assess?x=1"],
    ["GET", "admin/moderation/queue/assessed?kind=post"],
  ]) {
    assert.equal(allowedBackend(method, path), false, method + " " + path);
  }
});
