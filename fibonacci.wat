;;
;; fibonacci.wat
;;
;; Fibonacci recursivo en WebAssembly Text Format (WAT).
;; Misma lógica que la versión JavaScript:
;;   if (n <= 1) return n;
;;   return fibonacci(n-1) + fibonacci(n-2);
;;
;; Se compila a fibonacci.wasm con:  npx wat2wasm fibonacci.wat -o fibonacci.wasm
;;

(module
  ;; Exportamos la función "fibonacci" para que sea accesible desde JS
  (func $fibonacci (export "fibonacci") (param $n i32) (result i32)
    ;; if (n <= 1) return n;
    (if (result i32) (i32.le_s (local.get $n) (i32.const 1))
      (then (local.get $n))
      (else
        ;; return fibonacci(n-1) + fibonacci(n-2);
        (i32.add
          (call $fibonacci (i32.sub (local.get $n) (i32.const 1)))
          (call $fibonacci (i32.sub (local.get $n) (i32.const 2)))
        )
      )
    )
  )
)
