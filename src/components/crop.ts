/*
  The math behind ImageCropper, and cropImage. A frame is measured in image pixels at zoom 1, from the
  center of the image, so nothing here depends on how large the cropper is on screen. Centers are
  fractions of the image, 0 to 1. "Shown" means after rotation.
*/

export type CropRotation = 0 | 90 | 180 | 270;
export type CropPoint = { x: number; y: number };
/** The crop in pixels of the source image, before `rotation` (clockwise) is applied to the result. */
export type CropArea = { x: number; y: number; width: number; height: number; rotation: CropRotation };
export type CropSize = { width: number; height: number };
/** x and y are the frame's center. */
export type CropFrame = CropPoint & CropSize;

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export const turnSize = ({ width, height }: CropSize, rotation: number): CropSize => (rotation % 180 ? { width: height, height: width } : { width, height });

/** Where a point of the image ends up after turning the image clockwise. */
export function turnPoint({ x, y }: CropPoint, rotation: number): CropPoint {
  switch ((rotation + 360) % 360) {
    case 90: return { x: 1 - y, y: x };
    case 180: return { x: 1 - x, y: 1 - y };
    case 270: return { x: y, y: 1 - x };
    default: return { x, y };
  }
}

/** The largest centered frame of that aspect ratio inside the image. */
export function fitFrame(shown: CropSize, aspect: number): CropFrame {
  const width = Math.min(shown.width, shown.height * aspect);
  return { x: 0, y: 0, width, height: width / aspect };
}

/** Keeps the frame filled: its center stays half a frame away from the edges of the image. */
export function clampCenter(center: CropPoint, frame: CropSize, shown: CropSize, zoom: number): CropPoint {
  const hw = Math.min(0.5, frame.width / zoom / shown.width / 2);
  const hh = Math.min(0.5, frame.height / zoom / shown.height / 2);
  return { x: clamp(center.x, hw, 1 - hw), y: clamp(center.y, hh, 1 - hh) };
}

/** Moves the frame's edges named in `edges` ("n", "se"…), stopping at the image and at `min`. The image stays where it is. */
export function resizeFrame(frame: CropFrame, center: CropPoint, shown: CropSize, zoom: number, edges: string, dx: number, dy: number, min: number) {
  const axis = (at: number, size: number, c: number, full: number, d: number, start: boolean, end: boolean) => {
    const mid = at - (c - 0.5) * full * zoom; // the image's center
    const lo = Math.max(-full / 2, mid - (full * zoom) / 2);
    const hi = Math.min(full / 2, mid + (full * zoom) / 2);
    const least = Math.min(min, size);
    let a = at - size / 2;
    let b = at + size / 2;
    if (start) a = clamp(a + d, Math.min(lo, a), b - least);
    if (end) b = clamp(b + d, a + least, Math.max(hi, b));
    return { at: (a + b) / 2, size: b - a };
  };
  const h = axis(frame.x, frame.width, center.x, shown.width, dx, edges.includes("w"), edges.includes("e"));
  const v = axis(frame.y, frame.height, center.y, shown.height, dy, edges.includes("n"), edges.includes("s"));
  return {
    frame: { x: h.at, y: v.at, width: h.size, height: v.size },
    center: { x: center.x + (h.at - frame.x) / zoom / shown.width, y: center.y + (v.at - frame.y) / zoom / shown.height },
  };
}

/** Whole source pixels under the frame, always inside the image. `center` is in the unrotated source. */
export function cropArea(source: CropSize, frame: CropSize, center: CropPoint, zoom: number, rotation: CropRotation): CropArea {
  const size = turnSize(frame, rotation);
  const width = clamp(Math.round(size.width / zoom), 1, source.width);
  const height = clamp(Math.round(size.height / zoom), 1, source.height);
  return {
    x: clamp(Math.round(center.x * source.width - width / 2), 0, source.width - width),
    y: clamp(Math.round(center.y * source.height - height / 2), 0, source.height - height),
    width,
    height,
    rotation,
  };
}

export type CropImageOptions = {
  /** "image/jpeg" (default), "image/png" or "image/webp". JPEG has no transparency, so clear parts turn white. */
  type?: string;
  /** 0 to 1, for JPEG and WebP. */
  quality?: number;
  /** Width of the result in pixels; the height follows. Defaults to the crop's own size. */
  size?: number;
};

/** Cuts `area` out of an image and returns it as a file to upload. An image from another site has to allow it with CORS headers. */
export async function cropImage(src: string, area: Omit<CropArea, "rotation"> & { rotation?: CropRotation }, { type = "image/jpeg", quality = 0.92, size }: CropImageOptions = {}): Promise<Blob> {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = src;
  await image.decode();

  const { rotation = 0 } = area;
  const scale = size ? size / turnSize(area, rotation).width : 1;
  const width = Math.max(1, Math.round(area.width * scale));
  const height = Math.max(1, Math.round(area.height * scale));
  const canvas = document.createElement("canvas");
  Object.assign(canvas, turnSize({ width, height }, rotation));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("cropImage: no canvas");
  if (type === "image/jpeg") {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = "high";
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(image, area.x, area.y, area.width, area.height, -width / 2, -height / 2, width, height);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("cropImage: the browser could not encode the image"))), type, quality));
}
