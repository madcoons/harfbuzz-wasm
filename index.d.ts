/** What `hb.wasm` exports. Pointers and tags are numbers; the module needs no imports. */
export interface HarfBuzzExports {
  memory: WebAssembly.Memory;
  /** Call once, before anything else. */
  _initialize(): void;
  malloc(size: number): number;
  free(pointer: number): void;
  /** `mode` is an `hb_memory_mode_t`. Pass 0 for `userData` and `destroy`. */
  hb_blob_create(data: number, length: number, mode: number, userData: number, destroy: number): number;
  hb_blob_destroy(blob: number): void;
  hb_face_create(blob: number, index: number): number;
  hb_face_destroy(face: number): void;
  hb_font_create(face: number): number;
  hb_font_destroy(font: number): void;
  /** `variations` points to 8-byte items: a uint32 tag and a float32 value. */
  hb_font_set_variations(font: number, variations: number, count: number): void;
  hb_buffer_create(): number;
  hb_buffer_destroy(buffer: number): void;
  hb_buffer_add_utf8(buffer: number, text: number, length: number, itemOffset: number, itemLength: number): void;
  /** 4 is left to right, 5 right to left, 6 top to bottom, 7 bottom to top. */
  hb_buffer_set_direction(buffer: number, direction: number): void;
  hb_buffer_guess_segment_properties(buffer: number): void;
  /** `features` points to 16-byte items: uint32 tag, value, start and end. */
  hb_shape(font: number, buffer: number, features: number, count: number): void;
  hb_buffer_get_length(buffer: number): number;
  /** 20-byte items: the glyph id is the uint32 at 0, the cluster the one at 8. */
  hb_buffer_get_glyph_infos(buffer: number, length: number): number;
  /** 20-byte items of int32: x advance, y advance, x offset, y offset. */
  hb_buffer_get_glyph_positions(buffer: number, length: number): number;
  /** Points to a zero-terminated string. */
  hb_version_string(): number;
}
