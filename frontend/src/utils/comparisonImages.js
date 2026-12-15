async function responseError(response, fallback) {
  const text = await response.text();
  try {
    const body = JSON.parse(text);
    if (body.error) return new Error(body.error);
  } catch {
    // Cloudflare platform errors can be HTML pages.
  }
  return new Error(`${fallback} (HTTP ${response.status})`);
}

export async function apiJSON(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw await responseError(response, "Request failed");
  return response.json();
}

export async function loadImageData(url) {
  const response = await fetch(url);
  if (!response.ok) throw await responseError(response, "Could not load image");

  const bitmap = await createImageBitmap(await response.blob());
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

export function drawComparison(canvas, source, masks, opacity) {
  if (!source) return;
  canvas.width = source.width;
  canvas.height = source.height;

  const output = new Uint8ClampedArray(source.data);
  for (const mask of masks) {
    const [red, green, blue] = mask.color;
    for (let pixel = 0; pixel < mask.pixels.length; pixel++) {
      if (!mask.pixels[pixel]) continue;
      const offset = pixel * 4;
      output[offset] = red * opacity + output[offset] * (1 - opacity);
      output[offset + 1] = green * opacity + output[offset + 1] * (1 - opacity);
      output[offset + 2] = blue * opacity + output[offset + 2] * (1 - opacity);
    }
  }

  const context = canvas.getContext("2d");
  context.putImageData(new ImageData(output, source.width, source.height), 0, 0);
}
