// One-off icon generator for the PWA manifest (Task 11). Pure Node + zlib -
// no image library dependency for three tiny solid-shape PNGs. Not wired to
// any npm script; re-run manually (`node scripts/generate-icons.mjs`) only
// if the brand mark ever changes.
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const BG = [0x05, 0x05, 0x06]; // --bg
const ACCENT = [0xc8, 0xff, 0x2f]; // --accent

function crc32(buf) {
  let c;
  const table = crc32.table ?? (crc32.table = new Int32Array(256).map((_, n) => {
    c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c;
  }));
  let crc = -1;
  for (const byte of buf) crc = table[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function renderIcon(size) {
  const radius = size * 0.34;
  const cx = size / 2;
  const cy = size / 2;
  const raw = Buffer.alloc((size * 4 + 1) * size);

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0; // filter type: none
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const inCircle = dx * dx + dy * dy <= radius * radius;
      const [r, g, b] = inCircle ? ACCENT : BG;
      const offset = rowStart + 1 + x * 4;
      raw[offset] = r;
      raw[offset + 1] = g;
      raw[offset + 2] = b;
      raw[offset + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type: RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const outDir = dirname(fileURLToPath(import.meta.url)) + "/../public";
mkdirSync(`${outDir}/icons`, { recursive: true });
writeFileSync(`${outDir}/icons/icon-192.png`, renderIcon(192));
writeFileSync(`${outDir}/icons/icon-512.png`, renderIcon(512));
writeFileSync(`${outDir}/apple-touch-icon.png`, renderIcon(180));
console.log("Generated icon-192.png, icon-512.png, apple-touch-icon.png");
