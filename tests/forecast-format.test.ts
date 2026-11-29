import { test } from "node:test";
import assert from "node:assert/strict";
import {
  forecastDate,
  forecastNumber,
  supportsDirectFlow,
} from "../src/features/models/forecast-format";
import type { ForecastLocation } from "../src/lib/contracts";
test("missing flow is not zero and finite zero is retained", () => {
  assert.equal(forecastNumber(0), "0");
  for (const value of [null, undefined, NaN, Infinity, "10"])
    assert.equal(forecastNumber(value), "Chưa có dữ liệu");
});
test("daily labels retain UTC day across phone/browser timezones and reject rolled dates", () => {
  const previous = process.env.TZ;
  process.env.TZ = "America/Los_Angeles";
  try {
    assert.match(forecastDate("2026-11-29"), /29/);
    assert.equal(forecastDate("2026-02-30"), "Chưa có ngày hợp lệ");
    assert.equal(forecastDate("invalid"), "Chưa có ngày hợp lệ");
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
});
test("forecast needs both active status and an available direct-flow capability", () => {
  const point = {
    status: "ACTIVE",
    availableCapabilities: ["GLOFAS_DIRECT"],
  } as ForecastLocation;
  assert.equal(supportsDirectFlow(point), true);
  assert.equal(
    supportsDirectFlow({ ...point, status: "PENDING_VERIFICATION" }),
    false,
  );
  assert.equal(
    supportsDirectFlow({ ...point, availableCapabilities: [] }),
    false,
  );
});
