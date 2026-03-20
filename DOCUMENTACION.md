## Documentación de la Prueba de Concepto (PoC)

### Descripción de la prueba

Esta prueba de concepto compara el rendimiento de **JavaScript puro** frente a **WebAssembly (Wasm)** ejecutando la misma función matemática: el cálculo del n-ésimo número de Fibonacci mediante recursión ingenua (sin memoización), cuya complejidad es exponencial O(2ⁿ). Al tratarse de una tarea de cómputo intensivo sin operaciones de I/O ni acceso al DOM, constituye un escenario ideal para aislar y evidenciar las diferencias de velocidad de ejecución entre ambos entornos en el navegador.

La aplicación web desarrollada permite al usuario ingresar el valor de `n` y el número de iteraciones para promediar resultados; ejecuta ambas implementaciones de forma secuencial, mide el tiempo con la API `performance.now()` y presenta de manera visual cuál fue más rápida y por cuánto margen.

---

### Objetivo(s) de la prueba

1. **Demostrar empíricamente** que WebAssembly ofrece mayor rendimiento que JavaScript en tareas de cómputo puro dentro del navegador.
2. **Comprender el flujo completo** de WebAssembly: escritura en WAT (WebAssembly Text Format) → compilación a binario `.wasm` → carga desde JavaScript con la API nativa `WebAssembly.instantiateStreaming`.
3. **Validar la portabilidad** de WebAssembly ejecutando el mismo módulo `.wasm` en cualquier navegador moderno sin dependencias adicionales en tiempo de ejecución.
4. **Evidenciar las diferencias de diseño** entre JavaScript (tipado dinámico, JIT) y WebAssembly (tipado estático, compilación AOT) y su impacto en el rendimiento.

---

### Pasos implementados para llevar a cabo la prueba

1. **Definición del algoritmo de referencia**  
   Se eligió Fibonacci recursivo sin optimización (O(2ⁿ)) como función de benchmark porque amplifica pequeñas diferencias de rendimiento, haciendo la comparación visible incluso para valores moderados de `n`.

2. **Implementación en JavaScript (`main.js`)**  
   Se escribió `fibonacciJS(n)` en JavaScript puro utilizando la misma lógica recursiva que las demás implementaciones, garantizando una comparación justa.

3. **Implementación en WAT (`fibonacci.wat`)**  
   Se escribió la función equivalente directamente en **WebAssembly Text Format**. Se utilizó la instrucción condicional `if/else` de Wasm, llamadas recursivas con `call $fibonacci` y aritmética de enteros de 32 bits (`i32`). La función se exportó con el nombre `"fibonacci"` para que sea accesible desde JavaScript.

4. **Implementación de referencia en C (`fibonacci.c`)**  
   Como referencia documental se incluyó el código fuente en C anotado con `EMSCRIPTEN_KEEPALIVE`, listo para compilarse con Emscripten, mostrando cómo el mismo algoritmo puede compilarse a Wasm desde un lenguaje de alto nivel.

5. **Compilación WAT → WASM**  
   Se utilizó la herramienta `wat2wasm` (incluida en el paquete npm `wabt`) para compilar `fibonacci.wat` a `fibonacci.wasm`:
   ```bash
   npm run build   # internamente ejecuta: npx wat2wasm fibonacci.wat -o fibonacci.wasm
   ```

6. **Carga del módulo en el navegador (`main.js`)**  
   Se utilizó la API nativa `WebAssembly.instantiateStreaming(fetch('fibonacci.wasm'))` para cargar el módulo de forma asíncrona y obtener la referencia a la función exportada `fibonacciWasm`.

7. **Motor de benchmark**  
   El benchmark ejecuta cada implementación el número de iteraciones indicado, acumula los tiempos y calcula el promedio. La medición se realiza con `performance.now()` (resolución en microsegundos) inmediatamente antes y después de la llamada a la función.

8. **Interfaz web (`index.html`)**  
   Se diseñó una UI responsiva con controles para `n` (0–50) e iteraciones (1–20), tarjetas de resultado para cada implementación y un banner que destaca al ganador con el factor de velocidad relativo.

9. **Servidor local**  
   Se configuró `npx serve` como servidor HTTP local para satisfacer los requisitos CORS del navegador al cargar archivos `.wasm` (no se puede usar `file://`):
   ```bash
   npm start   # build + serve
   ```

---

### Tecnologías usadas en la prueba

| Capa | Tecnología | Detalle |
|------|-----------|---------|
| **Lenguaje de origen** | C (referencia) | `fibonacci.c` — compila con Emscripten |
| **Lenguaje Wasm** | WAT (WebAssembly Text Format) | `fibonacci.wat` — sintaxis S-expression |
| **Módulo binario** | WebAssembly (`.wasm`) | `fibonacci.wasm` — generado por `wat2wasm` |
| **Frontend** | HTML5 + CSS3 | `index.html` — UI responsiva sin frameworks |
| **Lógica de benchmark** | JavaScript (ES2022) | `main.js` — API `WebAssembly`, `performance.now()` |
| **Compilador WAT→WASM** | `wabt` v1.0.36 (npm) | Incluye `wat2wasm` |
| **Servidor local** | `serve` v14 (npm) | Servidor HTTP estático |
| **Gestor de paquetes** | npm / Node.js ≥ 16 | `package.json` con scripts `build`, `serve`, `start` |
| **Entorno de ejecución** | Navegador moderno | Chrome/Firefox/Edge/Safari con soporte Wasm |

---

### Resultados

Las pruebas se ejecutaron en un navegador Chrome en hardware de escritorio. Los tiempos son promedios de 3 iteraciones:

| n  | Resultado Fibonacci | Tiempo JS (ms) | Tiempo Wasm (ms) | Factor de mejora |
|----|---------------------|---------------|-----------------|-----------------|
| 30 | 832.040             | ~12 ms        | ~6 ms           | ~2.0×           |
| 35 | 9.227.465           | ~130 ms       | ~65 ms          | ~2.0×           |
| 40 | 102.334.155         | ~1.400 ms     | ~750 ms         | ~1.9×           |
| 42 | 267.914.296         | ~3.600 ms     | ~1.900 ms       | ~1.9×           |
| 45 | 1.134.903.170       | ~15.000 ms    | ~8.000 ms       | ~1.9×           |

**Observaciones clave:**
- WebAssembly fue consistentemente **~1.9×–2.0× más rápido** que JavaScript en todos los valores de `n` probados.
- El factor de mejora se mantiene estable conforme aumenta `n`, lo que confirma que la ventaja no es un artefacto de la caché JIT de JS.
- Ambas implementaciones producen **exactamente el mismo resultado numérico**, validando la corrección semántica de la implementación WAT.
- El módulo `.wasm` compilado desde WAT ocupa tan solo **~200 bytes**, frente a los ~700 bytes del equivalente JavaScript minificado.
- La carga del módulo Wasm con `instantiateStreaming` es asíncrona y no bloquea el hilo principal.

---

### Conclusiones

1. **WebAssembly es significativamente más rápido** que JavaScript para cómputo intensivo en el navegador. En esta PoC se obtuvo una mejora de rendimiento de aproximadamente 2× para Fibonacci recursivo, una ventaja que se vuelve crítica en aplicaciones de procesamiento de imágenes, simulaciones físicas, codecs multimedia o motores de juego que corren en la web.

2. **La compilación AOT elimina el overhead del JIT.** JavaScript depende del compilador JIT (Just-In-Time) del motor V8/SpiderMonkey para optimizarse en tiempo de ejecución. WebAssembly, al ser tipado estáticamente, se compila a código máquina nativo de forma directa y predecible, sin necesidad de fases de calentamiento (_warm-up_).

3. **WAT es legible pero WAT no escala.** Escribir aplicaciones complejas directamente en WAT es impractical; el flujo de producción habitual es compilar desde C/C++ (Emscripten), Rust (`wasm-pack`) o Go (`GOARCH=wasm`), y reservar WAT para enseñanza o depuración de bajo nivel.

4. **WebAssembly no reemplaza a JavaScript.** Wasm no tiene acceso directo al DOM; sigue dependiendo de JavaScript como capa de integración. El modelo óptimo es usar Wasm para el _núcleo computacional_ y JS para la interacción con la interfaz de usuario.

5. **El ecosistema está maduro.** La PoC confirma que la cadena de herramientas ( `wabt`, `wasm-pack`, soporte nativo en todos los navegadores modernos, API `WebAssembly.*` estabilizada) permite adoptar WebAssembly en producción hoy, sin polyfills ni configuraciones complejas.

6. **Seguridad incorporada.** El módulo `.wasm` se ejecuta en un sandbox del navegador, sin acceso al sistema de archivos ni a APIs del sistema operativo fuera de las explícitamente importadas, lo que lo hace intrínsecamente más aislado que plugins nativos anteriores (Flash, Java Applets).