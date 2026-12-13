import fs from 'node:fs';
import zlib from 'node:zlib';

const W = 512;
const H = 512;
const raw = Buffer.alloc((W * 4 + 1) * H);

// Point-in-shield test in normalized [-1, 1] space
function shieldDist(nx, ny) {
  // Top peak at (0, -0.82), upper corners at (+/-0.66, -0.60),
  // straight sides down to ny = -0.06, then curved taper to bottom tip (0, 0.82)
  if (ny < -0.82 || ny > 0.82) return 1;
  let halfW = 0;
  if (ny <= -0.6) {
    const t = (ny - -0.82) / 0.22;
    halfW = t * 0.66;
  } else if (ny <= -0.06) {
    halfW = 0.66;
  } else {
    const t = (ny - -0.06) / 0.88; // 0 to 1
    halfW = 0.66 * Math.pow(1 - Math.pow(t, 1.85), 0.72);
  }
  return Math.abs(nx) - halfW;
}

function insideFlame(nx, ny) {
  if (ny < -0.54 || ny > 0.5) return 0;
  const t = (ny + 0.54) / 1.04;
  const halfW = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.32;
  const wave = Math.sin(t * Math.PI * 2.1) * 0.035 * (1 - t);
  if (Math.abs(nx - wave) > halfW) return 0;

  const innerT = (ny + 0.1) / 0.56;
  if (innerT >= 0 && innerT <= 1) {
    const innerW = Math.sin(Math.pow(innerT, 0.75) * Math.PI) * 0.15;
    if (Math.abs(nx) <= innerW) return 2;
  }
  return 1;
}

for (let y = 0; y < H; y++) {
  const rowStart = y * (W * 4 + 1);
  raw[rowStart] = 0;
  for (let x = 0; x < W; x++) {
    const p = rowStart + 1 + x * 4;
    const nx = (x / W) * 2 - 1;
    const ny = (y / H) * 2 - 1;

    // Rounded dark square backdrop
    const r = 0.24;
    const ax = Math.max(0, Math.abs(nx) - (1 - r));
    const ay = Math.max(0, Math.abs(ny) - (1 - r));
    if (ax * ax + ay * ay > r * r) {
      raw[p] = 0;
      raw[p + 1] = 0;
      raw[p + 2] = 0;
      raw[p + 3] = 0;
      continue;
    }

    const sd = shieldDist(nx, ny);
    const inRim = sd <= 0 && sd > -0.065;
    const inShield = sd <= -0.065;

    if (inRim) {
      // Gold-to-amber-to-orange shield rim
      const k = Math.max(0, Math.min(1, (ny + 0.82) / 1.64));
      raw[p] = Math.round(253 - k * 55);
      raw[p + 1] = Math.round(220 - k * 130);
      raw[p + 2] = Math.round(70 - k * 55);
      raw[p + 3] = 255;
    } else if (inShield) {
      const f = insideFlame(nx, ny);
      if (f === 2) {
        const k = Math.max(0, Math.min(1, (ny + 0.1) / 0.56));
        raw[p] = 254;
        raw[p + 1] = Math.round(245 - k * 85);
        raw[p + 2] = Math.round(160 - k * 135);
        raw[p + 3] = 255;
      } else if (f === 1) {
        const k = Math.max(0, Math.min(1, (ny + 0.54) / 1.04));
        raw[p] = Math.round(253 - k * 33);
        raw[p + 1] = Math.round(212 - k * 158);
        raw[p + 2] = Math.round(68 - k * 48);
        raw[p + 3] = 255;
      } else {
        const k = Math.max(0, Math.min(1, (ny + 0.82) / 1.64));
        raw[p] = Math.round(32 - k * 16);
        raw[p + 1] = Math.round(34 - k * 17);
        raw[p + 2] = Math.round(42 - k * 22);
        raw[p + 3] = 255;
      }
    } else {
      raw[p] = 16;
      raw[p + 1] = 17;
      raw[p + 2] = 20;
      raw[p + 3] = 255;
    }
  }
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8;
ihdr[9] = 6;
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;
const idat = zlib.deflateSync(raw, { level: 9 });
const png = Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
fs.writeFileSync('electron/icon.png', png);
console.log('Generated shield+fire electron/icon.png:', png.length, 'bytes');
