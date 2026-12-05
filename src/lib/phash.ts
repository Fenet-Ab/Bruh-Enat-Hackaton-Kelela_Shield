/**
 * Client-side perceptual image hashing ("Image DNA").
 *
 * Everything here runs in the browser using the Canvas API. The original image
 * is NEVER uploaded, transmitted, or stored: only the resulting 64-bit
 * perceptual hash (a 16-character hexadecimal string) ever leaves the device.
 *
 * Algorithm (a standard DCT pHash):
 *   1. Decode the image and draw it into a 32x32 canvas.
 *   2. Convert to grayscale (luminance).
 *   3. Apply a 2D DCT-II.
 *   4. Keep the top-left 8x8 low-frequency coefficients (64 values).
 *   5. Compare each coefficient against the median (excluding the DC term) to
 *      produce 64 bits.
 *   6. Render those 64 bits as a 16-character hexadecimal hash.
 *
 * Two visually similar images produce hashes with a small Hamming distance.
 * A small distance is a similarity signal only — it is NOT proof that an image
 * was leaked, and it is NOT a definitive identification.
 */

const DCT_SIZE = 32;
const HASH_SIZE = 8;
export const HASH_BITS = HASH_SIZE * HASH_SIZE; // 64
export const HASH_HEX_LENGTH = 16;

const POPCOUNT = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4] as const;

/** Decode an image and return its 32x32 grayscale luminance values. */
async function grayscale32(file: Blob): Promise<Float64Array> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = DCT_SIZE;
    canvas.height = DCT_SIZE;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      throw new Error("Canvas is not available in this browser.");
    }
    ctx.drawImage(bitmap, 0, 0, DCT_SIZE, DCT_SIZE);
    const { data } = ctx.getImageData(0, 0, DCT_SIZE, DCT_SIZE);
    const gray = new Float64Array(DCT_SIZE * DCT_SIZE);
    for (let i = 0; i < gray.length; i += 1) {
      const r = data[i * 4];
      const g = data[i * 4 + 1];
      const b = data[i * 4 + 2];
      gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    }
    return gray;
  } finally {
    bitmap.close();
  }
}

function cosineTable(n: number): Float64Array {
  const table = new Float64Array(n * n);
  for (let u = 0; u < n; u += 1) {
    for (let x = 0; x < n; x += 1) {
      table[u * n + x] = Math.cos(((2 * x + 1) * u * Math.PI) / (2 * n));
    }
  }
  return table;
}

const COSINES = cosineTable(DCT_SIZE);

/** Separable 2D DCT-II over an n x n matrix. */
function dct2d(input: Float64Array, n: number): Float64Array {
  const tmp = new Float64Array(n * n);
  const out = new Float64Array(n * n);

  for (let y = 0; y < n; y += 1) {
    for (let u = 0; u < n; u += 1) {
      let sum = 0;
      for (let x = 0; x < n; x += 1) {
        sum += input[y * n + x] * COSINES[u * n + x];
      }
      tmp[y * n + u] = sum;
    }
  }

  for (let v = 0; v < n; v += 1) {
    for (let u = 0; u < n; u += 1) {
      let sum = 0;
      for (let y = 0; y < n; y += 1) {
        sum += tmp[y * n + u] * COSINES[v * n + y];
      }
      out[v * n + u] = sum;
    }
  }

  return out;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

/**
 * Compute the 64-bit perceptual hash of an image as a 16-character lowercase
 * hexadecimal string. The image itself never leaves the browser.
 */
export async function computePerceptualHash(file: Blob): Promise<string> {
  const gray = await grayscale32(file);
  const coeffs = dct2d(gray, DCT_SIZE);

  const lowFrequency: number[] = [];
  for (let v = 0; v < HASH_SIZE; v += 1) {
    for (let u = 0; u < HASH_SIZE; u += 1) {
      if (v === 0 && u === 0) continue; // exclude the DC term from the median
      lowFrequency.push(coeffs[v * DCT_SIZE + u]);
    }
  }
  const mid = median(lowFrequency);

  let bits = 0n;
  let index = 0;
  for (let v = 0; v < HASH_SIZE; v += 1) {
    for (let u = 0; u < HASH_SIZE; u += 1) {
      const value = coeffs[v * DCT_SIZE + u];
      const bit = value > mid ? 1 : 0;
      if (bit) {
        bits |= 1n << BigInt(HASH_BITS - 1 - index);
      }
      index += 1;
    }
  }

  return bits.toString(16).padStart(HASH_HEX_LENGTH, "0");
}

/** True when the value looks like a 16-character hexadecimal perceptual hash. */
export function isPerceptualHash(value: string): boolean {
  return /^[0-9a-fA-F]{16}$/.test(value.trim());
}

function normalizeHex(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Hamming distance between two equal-length hexadecimal hashes: the number of
 * differing bits (0 = identical, 64 = maximally different).
 */
export function hammingDistance(a: string, b: string): number {
  const x = normalizeHex(a);
  const y = normalizeHex(b);
  if (x.length !== y.length) {
    throw new Error("Hashes must be the same length.");
  }
  let distance = 0;
  for (let i = 0; i < x.length; i += 1) {
    const xv = Number.parseInt(x[i], 16);
    const yv = Number.parseInt(y[i], 16);
    if (Number.isNaN(xv) || Number.isNaN(yv)) {
      throw new Error("Hashes must be hexadecimal.");
    }
    distance += POPCOUNT[(xv ^ yv) & 0xf];
  }
  return distance;
}

/** Similarity as a 0..1 ratio derived from the Hamming distance. */
export function similarityPercent(distance: number): number {
  const clamped = Math.max(0, Math.min(HASH_BITS, distance));
  return Math.round((1 - clamped / HASH_BITS) * 100);
}

/** A short, human-readable protection reference derived from a local hash. */
export function makeLocalReference(hash: string): string {
  return `DNA-${normalizeHex(hash).slice(0, 8).toUpperCase()}`;
}
