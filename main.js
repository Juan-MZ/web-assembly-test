/**
 * main.js
 *
 * Lógica del benchmark: ejecuta Fibonacci recursivo en JS y Wasm,
 * mide tiempos con performance.now() y muestra los resultados en la UI.
 */

// ─────────────────────────────────────────────
//  Fibonacci recursivo en JavaScript puro
//  (misma lógica que fibonacci.wat / fibonacci.c)
// ─────────────────────────────────────────────
function fibonacciJS(n) {
    if (n <= 1) return n;
    return fibonacciJS(n - 1) + fibonacciJS(n - 2);
}

// ─────────────────────────────────────────────
//  Referencias al DOM
// ─────────────────────────────────────────────
const inputN = document.getElementById('inputN');
const iterations = document.getElementById('iterations');
const btnRun = document.getElementById('btnRun');
const statusEl = document.getElementById('status');
const warning = document.getElementById('warning');
const resultsDiv = document.getElementById('results');
const jsResult = document.getElementById('jsResult');
const jsTime = document.getElementById('jsTime');
const wasmResult = document.getElementById('wasmResult');
const wasmTime = document.getElementById('wasmTime');
const winnerDiv = document.getElementById('winner');

// ─────────────────────────────────────────────
//  Referencia a la función Wasm (se asigna tras cargar el módulo)
// ─────────────────────────────────────────────
let fibonacciWasm = null;

// ─────────────────────────────────────────────
//  Cargar fibonacci.wasm con la API nativa de WebAssembly
// ─────────────────────────────────────────────
(async function loadWasm() {
    try {
        const { instance } = await WebAssembly.instantiateStreaming(
            fetch('fibonacci.wasm')
        );
        // La función exportada desde el módulo WAT se llama "fibonacci"
        fibonacciWasm = instance.exports.fibonacci;
        statusEl.textContent = '✅ Módulo WebAssembly listo';
        btnRun.disabled = false;
    } catch (err) {
        statusEl.textContent = '❌ Error al cargar WebAssembly: ' + err.message;
        console.error(err);
    }
})();

// ─────────────────────────────────────────────
//  Mostrar aviso para valores grandes de n
// ─────────────────────────────────────────────
inputN.addEventListener('input', function () {
    warning.style.display = parseInt(inputN.value, 10) > 45 ? 'block' : 'none';
});

// ─────────────────────────────────────────────
//  Ejecución del benchmark
// ─────────────────────────────────────────────
btnRun.addEventListener('click', function () {
    const n = parseInt(inputN.value, 10);
    const runs = parseInt(iterations.value, 10);

    // Validación básica
    if (isNaN(n) || n < 0 || n > 50) {
        statusEl.textContent = '❌ Introduce un número entre 0 y 50';
        return;
    }
    if (isNaN(runs) || runs < 1 || runs > 20) {
        statusEl.textContent = '❌ Iteraciones debe estar entre 1 y 20';
        return;
    }

    // Deshabilitar botón y mostrar spinner
    btnRun.disabled = true;
    statusEl.innerHTML = '<span class="spinner"></span> Ejecutando benchmark…';
    resultsDiv.style.display = 'none';

    // Usar setTimeout para que el navegador renderice antes de bloquear el hilo
    setTimeout(function () {
        runBenchmark(n, runs);
    }, 50);
});

/**
 * Ejecuta el benchmark para JS y Wasm, calcula promedios
 * y actualiza la interfaz con los resultados.
 */
function runBenchmark(n, runs) {
    // ── JavaScript ──
    let jsTotalTime = 0;
    let jsRes = 0;

    for (let i = 0; i < runs; i++) {
        const t0 = performance.now();
        jsRes = fibonacciJS(n);
        const t1 = performance.now();
        jsTotalTime += (t1 - t0);
    }

    const jsAvg = jsTotalTime / runs;

    // ── WebAssembly ──
    let wasmTotalTime = 0;
    let wasmRes = 0;

    for (let i = 0; i < runs; i++) {
        const t0 = performance.now();
        // Llamada directa a la función exportada del módulo Wasm
        wasmRes = fibonacciWasm(n);
        const t1 = performance.now();
        wasmTotalTime += (t1 - t0);
    }

    const wasmAvg = wasmTotalTime / runs;

    // ── Mostrar resultados ──
    resultsDiv.style.display = 'grid';

    jsResult.textContent = jsRes.toLocaleString('es-ES');
    wasmResult.textContent = wasmRes.toLocaleString('es-ES');

    const runsLabel = runs > 1 ? ` (promedio de ${runs} ejecuciones)` : '';
    jsTime.textContent = `Tiempo: ${jsAvg.toFixed(2)} ms${runsLabel}`;
    wasmTime.textContent = `Tiempo: ${wasmAvg.toFixed(2)} ms${runsLabel}`;

    // ── Determinar ganador ──
    winnerDiv.style.display = 'block';
    winnerDiv.className = 'winner-banner';

    if (Math.abs(jsAvg - wasmAvg) < 0.5) {
        winnerDiv.classList.add('tie');
        winnerDiv.textContent = '🤝 Empate técnico — diferencia menor a 0.5 ms';
    } else if (wasmAvg < jsAvg) {
        const speedup = (jsAvg / wasmAvg).toFixed(2);
        winnerDiv.classList.add('wasm-wins');
        winnerDiv.textContent = `🏆 WebAssembly es más rápido — ${speedup}× más veloz`;
    } else {
        const speedup = (wasmAvg / jsAvg).toFixed(2);
        winnerDiv.classList.add('js-wins');
        winnerDiv.textContent = `🏆 JavaScript es más rápido — ${speedup}× más veloz`;
    }

    // Restaurar estado
    statusEl.textContent = '✅ Benchmark completado';
    btnRun.disabled = false;
}
