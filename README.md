# PoC: JavaScript vs WebAssembly — Fibonacci Recursivo

## ¿Qué es WebAssembly?

**WebAssembly (Wasm)** es un formato binario de instrucciones diseñado para ejecutarse en navegadores web a velocidad cercana a la nativa. Permite compilar lenguajes como C, C++ o Rust a un módulo `.wasm` que el navegador ejecuta directamente, complementando (no reemplazando) a JavaScript.

Las ventajas principales son:
- **Rendimiento predecible** — tipado estático, sin recolector de basura
- **Portabilidad** — funciona en todos los navegadores modernos
- **Seguridad** — se ejecuta en un sandbox aislado

---

## ¿Cómo funciona esta PoC?

Se implementa la función **Fibonacci recursiva** (complejidad exponencial `O(2^n)`) de dos formas:

| Implementación | Archivo          |
|----------------|------------------|
| JavaScript     | `main.js`        |
| WAT → WebAssembly| `fibonacci.wat`|

La aplicación web permite elegir un valor de `n`, ejecuta ambas versiones, mide el tiempo con `performance.now()` y muestra cuál fue más rápida.

---

## Requisitos previos

- **Node.js** ≥ 16 (para compilar y servir) — [nodejs.org](https://nodejs.org/)

> **No necesitas Emscripten.** El proyecto usa WAT (WebAssembly Text Format) y el paquete npm `wabt` para compilar a `.wasm`.

---

## Pasos para ejecutar

### 1. Instalar dependencias

```bash
npm install
```

### 2. Compilar WAT a WebAssembly

```bash
npm run build
```

Esto ejecuta `npx wat2wasm fibonacci.wat -o fibonacci.wasm` y genera el módulo binario.

### 3. Iniciar el servidor local

**Opción A — con npm:**
```bash
npm run serve
```

**Opción B — todo en un paso (compilar + servir):**
```bash
npm start
```

**Opción C — con Python:**
```bash
python -m http.server 8080
```

### 4. Abrir en el navegador

Ir a: [http://localhost:3000](http://localhost:3000) (npm serve) o [http://localhost:8080](http://localhost:8080) (Python).

> ⚠️ **No se puede abrir directamente con `file://`** porque los navegadores bloquean la carga de archivos `.wasm` por restricciones de seguridad CORS.

---

## Cómo usar la aplicación

1. Introduce el valor de **n** (por defecto 40)
2. Opcionalmente cambia el número de **iteraciones** para promediar resultados
3. Pulsa **"Ejecutar Benchmark"**
4. Observa los resultados: valor calculado, tiempo de cada implementación y cuál fue más rápida

---

## Resultados esperados

| n   | Resultado       | JS (aprox.)  | Wasm (aprox.) | Ganador |
|-----|-----------------|-------------|---------------|---------|
| 30  | 832.040         | ~15 ms      | ~8 ms         | Wasm    |
| 35  | 9.227.465       | ~150 ms     | ~80 ms        | Wasm    |
| 40  | 102.334.155     | ~1.500 ms   | ~800 ms       | Wasm    |
| 45  | 1.134.903.170   | ~17.000 ms  | ~9.000 ms     | Wasm    |

> Los tiempos varían según el hardware. WebAssembly suele ser **1.5×–2.5× más rápido** que JavaScript en esta tarea de cómputo puro porque:
> - Se compila a código máquina nativo AOT (ahead-of-time)
> - No tiene overhead de tipado dinámico ni JIT warm-up
> - Las llamadas recursivas son más eficientes en código nativo

---

## Estructura del proyecto

```
prueba_concepto_webassembly/
├── fibonacci.c          # Fuente C — Fibonacci recursivo (referencia)
├── fibonacci.wat        # Fuente WAT — misma lógica en WebAssembly Text Format
├── fibonacci.wasm       # (generado) Módulo WebAssembly compilado desde .wat
├── index.html           # Interfaz web (español)
├── main.js              # Lógica del benchmark y UI
├── package.json         # Dependencias y scripts npm
└── README.md            # Este archivo
```

---

## Licencia

MIT
