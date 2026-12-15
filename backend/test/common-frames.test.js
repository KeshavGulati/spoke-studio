import test from "node:test";
import assert from "node:assert/strict";
import { findCommonFrames } from "../../frontend/src/utils/commonFrames.js";

const frame = (name, width = 100, height = 50) => ({ name, width, height });

test("only frames present in every project are returned", () => {
  const projects = [
    { frames: [frame("shared.png"), frame("first-only.png"), frame("also-shared.png")] },
    { frames: [frame("also-shared.png"), frame("second-only.png"), frame("shared.png")] },
    { frames: [frame("third-only.png"), frame("shared.png"), frame("also-shared.png")] },
  ];

  assert.deepEqual(
    findCommonFrames(projects).map((item) => item.name),
    ["shared.png", "also-shared.png"],
  );
});

test("matching filenames with different dimensions are excluded", () => {
  const projects = [
    { frames: [frame("same-name.png", 100, 50)] },
    { frames: [frame("same-name.png", 200, 100)] },
  ];
  assert.deepEqual(findCommonFrames(projects), []);
});

test("fewer than two projects produce no comparison frames", () => {
  assert.deepEqual(findCommonFrames([{ frames: [frame("image.png")] }]), []);
  assert.deepEqual(findCommonFrames([]), []);
});
