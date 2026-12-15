export function toBinaryMask(rgba) {
  if (rgba.length % 4 !== 0) {
    throw new Error("Mask pixel data must contain RGBA values");
  }

  const binary = new Uint8Array(rgba.length / 4);
  for (let pixel = 0; pixel < binary.length; pixel++) {
    const offset = pixel * 4;
    binary[pixel] =
      rgba[offset + 3] > 0 &&
      (rgba[offset] > 0 || rgba[offset + 1] > 0 || rgba[offset + 2] > 0)
        ? 1
        : 0;
  }
  return binary;
}

export function calculateIoU(first, second) {
  if (first.length !== second.length) {
    throw new Error("Masks must have the same dimensions");
  }

  let intersection = 0;
  let union = 0;
  for (let pixel = 0; pixel < first.length; pixel++) {
    const a = Boolean(first[pixel]);
    const b = Boolean(second[pixel]);
    if (a && b) intersection++;
    if (a || b) union++;
  }

  return {
    intersection,
    union,
    // Two empty masks are identical by convention.
    iou: union === 0 ? 1 : intersection / union,
  };
}

export function pairwiseIoU(masks) {
  const comparisons = [];
  for (let first = 0; first < masks.length; first++) {
    for (let second = first + 1; second < masks.length; second++) {
      comparisons.push({
        firstId: masks[first].id,
        secondId: masks[second].id,
        firstName: masks[first].name,
        secondName: masks[second].name,
        ...calculateIoU(masks[first].pixels, masks[second].pixels),
      });
    }
  }
  return comparisons;
}
