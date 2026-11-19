import { test } from "node:test";
import assert from "node:assert/strict";
import { TRAJECTORY, countAtProgress } from "./site-metrics";

test("official trajectory is 20 years", () => assert.equal(TRAJECTORY.years, 20));
test("live broadcast threshold is more than 300", () => assert.equal(TRAJECTORY.liveBroadcasts, 300));
test("there are four owned media platforms", () => assert.equal(TRAJECTORY.ownedMedia, 4));
test("counting reaches the exact target and clamps out-of-range progress", () => {
  assert.equal(countAtProgress(300, 0), 0);
  assert.equal(countAtProgress(300, 0.5), 263);
  assert.equal(countAtProgress(300, 1), 300);
  assert.equal(countAtProgress(4, 2), 4);
  assert.equal(countAtProgress(20, -1), 0);
});