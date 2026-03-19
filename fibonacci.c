/**
 * fibonacci.c
 * 
 * Implementación recursiva de Fibonacci para compilar a WebAssembly
 * mediante Emscripten.
 *
 * Compilar con:
 *   emcc fibonacci.c -o fibonacci.js \
 *     -s EXPORTED_FUNCTIONS='["_fibonacci"]' \
 *     -s EXPORTED_RUNTIME_METHODS='["ccall"]'
 */

#include <emscripten.h>

/**
 * Calcula el n-ésimo número de Fibonacci de forma recursiva.
 * Complejidad exponencial O(2^n) — intencionalmente no optimizado
 * para evidenciar la diferencia de rendimiento entre JS y Wasm.
 */
EMSCRIPTEN_KEEPALIVE
int fibonacci(int n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}
