# @madcoons/harfbuzz-wasm

[HarfBuzz](https://github.com/harfbuzz/harfbuzz) 8.3.1 text shaping compiled to one `.wasm` file, with no
JavaScript wrapper and no imports. It keeps everything that affects shaping: the old `kern` table, GPOS and GSUB,
AAT, variable fonts, CFF and every script. Color glyph tables are left out, so where a color font has no positions for
its marks, they are placed by the plain outlines.

> **Unofficial.** This is independent packaging; it isn't made or endorsed by the HarfBuzz authors.

## Install

```json
"dependencies": {
  "@madcoons/harfbuzz-wasm": "https://github.com/madcoons/harfbuzz-wasm/releases/download/v8.3.1/madcoons-harfbuzz-wasm-8.3.1.tgz"
}
```

## Use

With Vite:

```ts
import type { HarfBuzzExports } from "@madcoons/harfbuzz-wasm";
import url from "@madcoons/harfbuzz-wasm/hb.wasm?url";

const { instance } = await WebAssembly.instantiateStreaming(fetch(url));
const hb = instance.exports as unknown as HarfBuzzExports;
hb._initialize();
```

The functions are HarfBuzz's own C API, listed in [index.d.ts](index.d.ts). `test.mjs` shows how to shape a text.
A view on `hb.memory.buffer` stops working when memory grows, so make it again after each call.

## Build

You need Docker, git and Node.js.

```sh
./build.sh
node test.mjs
```

To release, run the Release workflow from the Actions tab.

## License

The files in this repository are MIT ([LICENSE](LICENSE)). `hb.wasm` is compiled HarfBuzz, under its own license
([COPYING](COPYING)).
