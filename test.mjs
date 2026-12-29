// Checks hb.wasm: it loads without imports, reports 15.0.0 and applies an old-style kern table.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { instance } = await WebAssembly.instantiate(readFileSync(new URL("hb.wasm", import.meta.url)), {});
const hb = instance.exports;
hb._initialize();

const version = Buffer.from(hb.memory.buffer, hb.hb_version_string(), 6).toString();
assert.equal(version, "15.0.0");

const u16 = (...values) => {
  const bytes = Buffer.alloc(values.length * 2);
  values.forEach((value, i) => bytes.writeUInt16BE(value & 0xffff, i * 2));
  return bytes;
};

// A font with glyph 1 for A and 2 for V, both 600 wide, and a kern table that moves AV 100 closer.
const tables = {
  cmap: u16(0, 1, 3, 1, 0, 12, 4, 32, 0, 4, 4, 1, 0, 0x41, 0x56, 0, 0x41, 0x56, 1 - 0x41, 2 - 0x56, 0, 0),
  head: u16(1, 0, 0, 0, 0, 0, 0x5f0f, 0x3cf5, 0, 1000, ...Array(17).fill(0)),
  hhea: u16(1, 0, 800, -200, ...Array(13).fill(0), 3),
  hmtx: u16(600, 0, 600, 0, 600, 0),
  kern: u16(0, 1, 0, 20, 1, 1, 6, 0, 0, 1, 2, -100),
  maxp: u16(0, 0x5000, 3),
};
const names = Object.keys(tables);
let offset = 12 + 16 * names.length;
const records = names.map((name) => {
  const record = Buffer.alloc(16, name, "latin1");
  record.writeUInt32BE(0, 4);
  record.writeUInt32BE(offset, 8);
  record.writeUInt32BE(tables[name].length, 12);
  offset += tables[name].length;
  return record;
});
const font = Buffer.concat([u16(1, 0, names.length, 0, 0, 0), ...records, ...Object.values(tables)]);

const copyIn = (bytes) => {
  const pointer = hb.malloc(bytes.length);
  new Uint8Array(hb.memory.buffer).set(bytes, pointer);
  return pointer;
};
const hbFont = hb.hb_font_create(hb.hb_face_create(hb.hb_blob_create(copyIn(font), font.length, 2, 0, 0), 0));

const shape = (text) => {
  const buffer = hb.hb_buffer_create();
  hb.hb_buffer_add_utf8(buffer, copyIn(Buffer.from(text)), text.length, 0, text.length);
  hb.hb_buffer_guess_segment_properties(buffer);
  hb.hb_shape(hbFont, buffer, 0, 0);
  const length = hb.hb_buffer_get_length(buffer);
  const infos = new Uint32Array(hb.memory.buffer, hb.hb_buffer_get_glyph_infos(buffer, 0), length * 5);
  const positions = new Int32Array(hb.memory.buffer, hb.hb_buffer_get_glyph_positions(buffer, 0), length * 5);
  return Array.from({ length }, (_, i) => ({ glyph: infos[i * 5], advance: positions[i * 5] }));
};
const width = (text) => shape(text).reduce((sum, { advance }) => sum + advance, 0);

assert.deepEqual(shape("AV").map(({ glyph }) => glyph), [1, 2]);
assert.equal(width("VA"), 1200);
assert.equal(width("AV"), 1100);

// More than the starting memory, to see that it grows.
const before = hb.memory.buffer.byteLength;
assert.notEqual(hb.malloc(before), 0);
assert.ok(hb.memory.buffer.byteLength > before);

console.log("ok");
