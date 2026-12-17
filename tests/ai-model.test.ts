import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fromPlain,
  hasAiData,
  levelRank,
  levelTone,
  percent,
  rowRank,
  suggestionRank,
  suggestionTone,
} from "../src/features/moderation/ai-model";
import type { AssessedQueueItem, QueueItem } from "../src/lib/contracts";

const item = (id: number): QueueItem => ({
  kind: "POST",
  id,
  parentPostId: null,
  areaId: 1,
  author: { id: 1, displayName: "A" },
  title: null,
  content: "x",
  media: [],
});
const row = (
  id: number,
  suggestion: "LIKELY_OK" | "REVIEW" | "REVIEW_HIGH" | null,
  level: "LOW" | "MEDIUM" | "HIGH",
): AssessedQueueItem => ({
  item: item(id),
  assessment: suggestion && {
    suggestion,
    scores: {},
    reasons: [],
    modelVersion: "v",
    verification: null,
  },
  dataCheck: null,
  verificationLevel: level,
});

test("rank orders the most urgent first and treats unknown values as lowest", () => {
  assert.equal(suggestionRank("REVIEW_HIGH"), 0);
  assert.equal(suggestionRank("REVIEW"), 1);
  for (const value of ["LIKELY_OK", "", "review", "AUTO_DELETE", null, undefined])
    assert.equal(suggestionRank(value), 2, String(value));
  assert.equal(levelRank("HIGH"), 0);
  assert.equal(levelRank("MEDIUM"), 1);
  for (const value of ["LOW", "", "high", "x", null, undefined])
    assert.equal(levelRank(value), 2, String(value));
});

test("row rank takes the most urgent of suggestion and verification level", () => {
  assert.equal(rowRank(row(1, "LIKELY_OK", "HIGH")), 0);
  assert.equal(rowRank(row(1, "REVIEW_HIGH", "LOW")), 0);
  assert.equal(rowRank(row(1, "REVIEW", "LOW")), 1);
  assert.equal(rowRank(row(1, "LIKELY_OK", "MEDIUM")), 1);
  assert.equal(rowRank(row(1, "LIKELY_OK", "LOW")), 2);
  assert.equal(rowRank(row(1, null, "LOW")), 2); // không có AI: không tự ý nâng ưu tiên
  assert.equal(rowRank(row(1, null, "HIGH")), 0); // mức đối chiếu dữ liệu vẫn được tính khi AI tắt
});

test("sorting by rank is stable for equal ranks", () => {
  const rows = [
    row(1, "LIKELY_OK", "LOW"),
    row(2, "REVIEW_HIGH", "LOW"),
    row(3, "LIKELY_OK", "LOW"),
    row(4, "REVIEW", "LOW"),
  ];
  const sorted = [...rows].sort((a, b) => rowRank(a) - rowRank(b));
  assert.deepEqual(
    sorted.map((r) => r.item.id),
    [2, 4, 1, 3],
  );
});

test("tones map risk to colour and never mark unknown values as dangerous", () => {
  assert.equal(suggestionTone("REVIEW_HIGH"), "danger");
  assert.equal(suggestionTone("REVIEW"), "warning");
  assert.equal(suggestionTone("LIKELY_OK"), "success");
  assert.equal(suggestionTone("???"), "success");
  assert.equal(levelTone("HIGH"), "danger");
  assert.equal(levelTone("MEDIUM"), "warning");
  assert.equal(levelTone("LOW"), "");
  assert.equal(levelTone(null), "");
});

test("fromPlain wraps queue items without any AI data", () => {
  const rows = fromPlain([item(1), item(2)]);
  assert.equal(rows.length, 2);
  assert.ok(rows.every((r) => r.assessment === null && r.dataCheck === null));
  assert.ok(rows.every((r) => r.verificationLevel === "LOW"));
  assert.equal(hasAiData(rows), false);
  assert.equal(hasAiData([row(1, "LIKELY_OK", "LOW")]), true);
  assert.equal(hasAiData([]), false);
  assert.equal(hasAiData(undefined), false);
});

test("percent clamps to 0-100 and rejects non-numbers", () => {
  assert.equal(percent(0), "0%");
  assert.equal(percent(1), "100%");
  assert.equal(percent(0.505), "51%");
  assert.equal(percent(0.994), "99%");
  assert.equal(percent(-0.5), "0%");
  assert.equal(percent(7), "100%");
  for (const value of [NaN, Infinity, null, undefined])
    assert.equal(percent(value as number), "—");
});
