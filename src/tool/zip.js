// A very small ZIP reader and writer (Word .docx and OpenDocument .odt files are ZIPs).
// Reading inflates with the browser's own DecompressionStream; writing stores files uncompressed.

const u16 = (b, o) => b[o] | (b[o + 1] << 8);
const u32 = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;

async function inflateRaw(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// Returns { names, read(name) -> Uint8Array | null }
export function openZip(buffer) {
  const b = new Uint8Array(buffer);
  let end = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) {
    if (b[i] === 0x50 && b[i + 1] === 0x4b && b[i + 2] === 0x05 && b[i + 3] === 0x06) { end = i; break; }
  }
  if (end < 0) throw new Error('This is not a valid Word or OpenDocument file.');
  const count = u16(b, end + 10);
  let p = u32(b, end + 16);
  const entries = new Map();
  for (let n = 0; n < count && p + 46 <= b.length; n++) {
    if (u32(b, p) !== 0x02014b50) break;
    const method = u16(b, p + 10);
    const compSize = u32(b, p + 20);
    const nameLen = u16(b, p + 28);
    const extraLen = u16(b, p + 30);
    const commentLen = u16(b, p + 32);
    const local = u32(b, p + 42);
    const name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nameLen));
    entries.set(name, { method, compSize, local });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return {
    names: [...entries.keys()],
    async read(name) {
      const e = entries.get(name);
      if (!e) return null;
      const start = e.local + 30 + u16(b, e.local + 26) + u16(b, e.local + 28);
      const data = b.subarray(start, start + e.compSize);
      if (e.method === 0) return data;
      if (e.method === 8) return inflateRaw(data);
      throw new Error('This file uses a compression this app cannot read.');
    },
  };
}

// ---- writing ----
let crcTable = null;
function crc32(bytes) {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// files: [{ name, text }]  ->  Uint8Array of a ZIP with the files stored as they are
export function makeZip(files) {
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  const put16 = (a, o, v) => { a[o] = v & 255; a[o + 1] = (v >>> 8) & 255; };
  const put32 = (a, o, v) => { a[o] = v & 255; a[o + 1] = (v >>> 8) & 255; a[o + 2] = (v >>> 16) & 255; a[o + 3] = (v >>> 24) & 255; };
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = typeof f.text === 'string' ? enc.encode(f.text) : f.data;
    const crc = crc32(data);
    const head = new Uint8Array(30 + name.length);
    put32(head, 0, 0x04034b50); put16(head, 4, 20); put16(head, 6, 0x0800); put16(head, 8, 0);
    put16(head, 10, 0); put16(head, 12, 0x21); // time, date (1980-01-01)
    put32(head, 14, crc); put32(head, 18, data.length); put32(head, 22, data.length);
    put16(head, 26, name.length); put16(head, 28, 0);
    head.set(name, 30);
    const cen = new Uint8Array(46 + name.length);
    put32(cen, 0, 0x02014b50); put16(cen, 4, 20); put16(cen, 6, 20); put16(cen, 8, 0x0800); put16(cen, 10, 0);
    put16(cen, 12, 0); put16(cen, 14, 0x21);
    put32(cen, 16, crc); put32(cen, 20, data.length); put32(cen, 24, data.length);
    put16(cen, 28, name.length); put32(cen, 42, offset);
    cen.set(name, 46);
    parts.push(head, data);
    central.push(cen);
    offset += head.length + data.length;
  }
  const cenSize = central.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array(22);
  put32(end, 0, 0x06054b50); put16(end, 8, files.length); put16(end, 10, files.length);
  put32(end, 12, cenSize); put32(end, 16, offset);
  const all = [...parts, ...central, end];
  const out = new Uint8Array(all.reduce((n, a) => n + a.length, 0));
  let at = 0;
  for (const a of all) { out.set(a, at); at += a.length; }
  return out;
}
