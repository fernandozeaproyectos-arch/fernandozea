import { test } from "node:test";
import assert from "node:assert/strict";
import { TRAJECTORY, countAtProgress } from "./site-metrics";

test("official trajectory is 20 years", () => assert.equal(TRAJECTORY.years, 20));
test("live broadcast threshold is more than 500", () =>
  assert.equal(TRAJECTORY.liveBroadcasts, 500));
test("there are four owned media platforms", () => assert.equal(TRAJECTORY.ownedMedia, 4));
test("counting reaches the exact target and clamps out-of-range progress", () => {
  assert.equal(countAtProgress(500, 0), 0);
  assert.equal(countAtProgress(500, 0.5), 438);
  assert.equal(countAtProgress(500, 1), 500);
  assert.equal(countAtProgress(4, 2), 4);
  assert.equal(countAtProgress(20, -1), 0);
});
