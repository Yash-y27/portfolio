/**
 * Checks a file's first bytes ("magic bytes") against its extension. The browser's
 * Content-Type and the file name can both be faked; the bytes are what a viewer
 * actually interprets.
 */
const ascii = (bytes: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...bytes.subarray(start, start + length));

function isAvif(bytes: Uint8Array): boolean {
  if (bytes.length < 16 || ascii(bytes, 4, 4) !== "ftyp") return false;
  const boxSize = Math.min(
    ((bytes[0]! << 24) | (bytes[1]! << 16) | (bytes[2]! << 8) | bytes[3]!) >>> 0,
    bytes.length,
  );
  // Major brand at 8, then compatible brands from 16, four bytes each.
  for (let offset = 8; offset + 4 <= boxSize; offset += offset === 8 ? 8 : 4) {
    const brand = ascii(bytes, offset, 4);
    if (brand === "avif" || brand === "avis") return true;
  }
  return false;
}

const CHECKS: Record<string, (bytes: Uint8Array) => boolean> = {
  png: (b) => b.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v),
  jpg: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  webp: (b) => b.length >= 12 && ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WEBP",
  avif: isAvif,
  pdf: (b) => b.length >= 5 && ascii(b, 0, 5) === "%PDF-",
};

export function fileExtension(path: string): string {
  return path.slice(path.lastIndexOf(".") + 1).toLowerCase();
}

export function matchesSignature(bytes: Uint8Array, extension: string): boolean {
  const check = CHECKS[extension === "jpeg" ? "jpg" : extension];
  return check ? check(bytes) : false;
}
