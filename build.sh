#!/usr/bin/env bash
# Builds hb.wasm from the official HarfBuzz source. Needs git and Docker.
set -euo pipefail
cd "$(dirname "$0")"

HARFBUZZ_COMMIT=2b3631a866b3077d9d675caa4ec9010b342b5a7c # 8.3.1
EMSDK_IMAGE=emscripten/emsdk:7.0.5@sha256:b65cf3fb6a6737d45401458342164e1e5a1f20b5917bc4dc6c445bae6a0f10c1

exports=(
  malloc free
  hb_blob_create hb_blob_destroy
  hb_face_create hb_face_destroy
  hb_font_create hb_font_destroy hb_font_set_variations
  hb_buffer_create hb_buffer_destroy hb_buffer_add_utf8
  hb_buffer_set_direction hb_buffer_guess_segment_properties
  hb_buffer_get_length hb_buffer_get_glyph_infos hb_buffer_get_glyph_positions
  hb_shape hb_version_string
)

# Only parts that shaping doesn't need. HB_TINY, HB_LEAN and HB_MINI also drop the kern table, AAT,
# variations and CFF, which changes results.
leave_out=(
  HB_DISABLE_DEPRECATED HB_NO_ATEXIT HB_NO_ERRNO HB_NO_GETENV HB_NO_MMAP HB_NO_MT HB_NO_OPEN HB_NO_SETLOCALE
  HB_NO_BUFFER_MESSAGE HB_NO_BUFFER_SERIALIZE HB_NO_BUFFER_VERIFY
  HB_NO_COLOR HB_NO_PAINT # marks a font has no positions for are then placed by its plain outlines
  HB_NO_MATH HB_NO_META HB_NO_METRICS HB_NO_NAME HB_NO_STYLE
)

rm -rf build
git init -q build/harfbuzz
git -C build/harfbuzz fetch -q --depth 1 https://github.com/harfbuzz/harfbuzz "$HARFBUZZ_COMMIT"
git -C build/harfbuzz checkout -q FETCH_HEAD

docker run --rm -u "$(id -u):$(id -g)" -v "$PWD:/src" -w /src "$EMSDK_IMAGE" \
  emcc hb.cc -Ibuild/harfbuzz/src -o hb.wasm \
  -std=c++11 -Os -flto -fno-exceptions -fno-rtti -fno-threadsafe-statics -w \
  -DNDEBUG "${leave_out[@]/#/-D}" \
  --no-entry -sSTANDALONE_WASM -sFILESYSTEM=0 -sALLOW_MEMORY_GROWTH -sSTACK_SIZE=1MB \
  -sEXPORTED_FUNCTIONS="$(IFS=,; echo "${exports[*]/#/_}")"

ls -l hb.wasm
