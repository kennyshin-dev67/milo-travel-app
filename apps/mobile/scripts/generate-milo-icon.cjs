const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");

const forest = [0x34, 0x4e, 0x41, 255];
const cream = [0xf8, 0xf5, 0xef, 255];
const coral = [0xf2, 0x8c, 0x68, 255];
const empty = [0, 0, 0, 0];
const output = (...parts) => path.join(__dirname, "..", ...parts);

function crc32(buffer) {
  let crc = -1;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ -1) >>> 0;
}
function chunk(name, data) {
  const type = Buffer.from(name);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([type, data])));
  return Buffer.concat([length, type, data, checksum]);
}
function render(size, withBackground) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  const scale = size / 512;
  const radius = 112 * scale;
  const centers = [204 * scale, 308 * scale];
  const cy = 256 * scale;
  const dotRadius = 47 * scale;
  const stroke = 22 * scale;
  for (let y = 0; y < size; y++) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const dx = Math.max(0, Math.abs(px - size / 2) - (size / 2 - radius));
      const dy = Math.max(0, Math.abs(py - size / 2) - (size / 2 - radius));
      const insideBackground = withBackground && (dx * dx + dy * dy <= radius * radius);
      const ax = centers[0];
      const bx = centers[1];
      const lineX = Math.max(ax, Math.min(bx, px));
      const linked = Math.hypot(px - lineX, py - cy) <= stroke;
      const leftDot = Math.hypot(px - ax, py - cy) <= dotRadius;
      const rightDot = Math.hypot(px - bx, py - cy) <= dotRadius;
      let color = insideBackground ? forest : empty;
      if (linked) color = cream;
      if (leftDot) color = coral;
      if (rightDot) color = cream;
      const start = row + 1 + x * 4;
      raw.set(color, start);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([signature, chunk("IHDR", header), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

fs.mkdirSync(output("assets"), { recursive: true });
fs.writeFileSync(output("assets", "icon.png"), render(512, true));
fs.writeFileSync(output("assets", "adaptive-icon.png"), render(512, false));
fs.writeFileSync(output("assets", "splash.png"), render(512, false));
fs.writeFileSync(output("..", "..", "public", "icon-192.png"), render(192, true));
fs.writeFileSync(output("..", "..", "public", "icon-512.png"), render(512, true));
