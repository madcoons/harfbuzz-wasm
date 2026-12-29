#include "harfbuzz.cc"

// Emscripten calls this when memory grows; defined here, the module needs no imports.
extern "C" void emscripten_notify_memory_growth (size_t) {}
