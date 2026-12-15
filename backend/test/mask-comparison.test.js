import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateIoU,
  pairwiseIoU,
  toBinaryMask,
} from "../../frontend/src/utils/maskComparison.js";

test("binary conversion uses visible nonzero pixels and ignores transparent pixels", () => {
  const rgba = new Uint8Array([
    255, 255, 255, 255,
    0, 0, 0, 255,
    20, 0, 0, 0,
    0, 0, 40, 255,
  ]);
  assert.deepEqual([...toBinaryMask(rgba)], [1, 0, 0, 1]);
});

test("IoU calculates intersection and union for partially overlapping masks", () => {
  const result = calculateIoU(
    new Uint8Array([1, 1, 0, 0]),
    new Uint8Array([1, 0, 1, 0]),
  );
  assert.equal(result.intersection, 1);
  assert.equal(result.union, 3);
  assert.equal(result.iou, 1 / 3);
});

test("IoU handles disjoint, identical, and empty masks", () => {
  assert.equal(
    calculateIoU(new Uint8Array([1, 0]), new Uint8Array([0, 1])).iou,
    0,
  );
  assert.equal(
    calculateIoU(new Uint8Array([1, 0]), new Uint8Array([1, 0])).iou,
    1,
  );
  assert.equal(
    calculateIoU(new Uint8Array([0, 0]), new Uint8Array([0, 0])).iou,
    1,
  );
});

test("pairwise comparison includes every unique pair once", () => {
  const masks = [
    { id: "a", name: "A", pixels: new Uint8Array([1, 1]) },
    { id: "b", name: "B", pixels: new Uint8Array([1, 0]) },
    { id: "c", name: "C", pixels: new Uint8Array([0, 1]) },
  ];
  const comparisons = pairwiseIoU(masks);
  assert.equal(comparisons.length, 3);
  assert.deepEqual(
    comparisons.map((pair) => [pair.firstId, pair.secondId]),
    [["a", "b"], ["a", "c"], ["b", "c"]],
  );
  assert.equal(comparisons[2].iou, 0);
});

test("IoU rejects masks with different dimensions", () => {
  assert.throws(
    () => calculateIoU(new Uint8Array([1]), new Uint8Array([1, 0])),
    /same dimensions/,
  );
});
