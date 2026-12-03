# Rendimiento del portal

**El síntoma (2026-12-02):** en el PC del trabajo (Intel Core i7 de segunda generación, 16 GB de RAM, SSD), al dejar una tecla presionada en un campo como _Dirección_, las letras no salen una por una: salen a tirones, varias de golpe.

Este documento tiene tres partes: cómo se midió (el plan sencillo), qué dieron las mediciones, y el plan de arreglos con su resultado. Las mediciones se repiten con los scripts de `scripts/perf/` (ver "Cómo volver a medir").

## 1. Plan de medición

La idea es medir lo mismo que se siente: dejar una tecla presionada y contar cuántas letras salen de golpe y cuánto tarda cada una en verse.

1. **El navegador con la CPU frenada.** Chrome sin ventana, controlado desde Node por el protocolo de DevTools, con un perfil limpio (sin extensiones ni datos: carga el ICA de fábrica). La CPU se frena con la misma opción del panel Performance de DevTools:
   - **1×**: este PC (AMD Ryzen 5 7600X), como referencia.
   - **4×**: lo más parecido a un i7 de segunda generación (en pruebas de navegador como Speedometer rinde cerca de la cuarta parte).
   - **6×**: el caso pesimista (portátil, antivirus, varias apps abiertas).
2. **Dos modos de la app.** `pnpm dev` (lo que se usa en el trabajo y en la demo) y el build de producción (`pnpm build` + `pnpm preview`, lo que recibiría un contribuyente).
3. **Tres escenarios de escritura:**
   - **Dirección** (paso Datos): una tecla sostenida 3 segundos al ritmo de repetición de Windows, una cada 33 ms (90 letras).
   - **Dinero** (paso Base gravable, `total_ingresos_nacionales`): un dígito sostenido (40 veces). Es el camino del `NumberInput` y de los cálculos encadenados.
   - **Buscador de actividades** (paso Actividades gravadas): escribir "comercio al por menor" a una letra cada 60 ms, con la lista de 450 actividades abierta.
4. **Qué se anota de cada corrida:**
   - **retraso por tecla**: desde que se presiona hasta el cuadro en que la letra ya se ve (mediana, p95, máximo);
   - **tirones**: en cuántos cuadros aparecieron letras nuevas y cuántas letras salieron de golpe en un mismo cuadro;
   - **pantalla congelada**: el hueco más largo sin pintar mientras se escribe;
   - **hilo principal por tecla**: tiempo ocupado por cada tecla (JavaScript, estilos y layout), cuántos componentes de React se vuelven a dibujar y, en desarrollo, cuántos elementos de React se crean y en qué componente (en desarrollo cada elemento guarda una traza de pila, y eso es lo que más pesa);
   - **a dónde se va el tiempo**: un perfil de CPU agrupado por zona (React, Zod, el motor, los componentes, el navegador).
5. **El motor solo, sin navegador:** lo que hace el hook en cada tecla (`resolveRuntime` + `validateRuntime`) medido en Node, para separar el costo del motor del costo de dibujar.

La regla para leer los números: Windows repite la tecla cada ~33 ms. Si una tecla cuesta más que eso, las siguientes hacen fila, y cuando el navegador por fin pinta, salen todas juntas: ese es el tirón.

## 2. Resultados de la medición (antes de los arreglos)

### Dirección: tecla sostenida 3 s (90 letras)

| Modo       | CPU | Retraso por tecla (mediana / p95 / máx.) | Cuadros con letras nuevas | Máx. letras de golpe | Pantalla congelada | Hilo por tecla |
| ---------- | --- | ---------------------------------------- | ------------------------- | -------------------- | ------------------ | -------------- |
| desarrollo | 1×  | 9 / 17 / 31 ms                           | 90 de 90                  | 1                    | 31 ms              | 8,7 ms         |
| desarrollo | 4×  | **1.164 / 1.933 / 2.070 ms**             | **4 de 90**               | **40**               | **1.492 ms**       | **44 ms**      |
| desarrollo | 6×  | **5.366 / 6.685 / 6.811 ms**             | **3 de 90**               | **65**               | **1.888 ms**       | **85 ms**      |
| producción | 1×  | 7 / 16 / 17 ms                           | 90 de 90                  | 1                    | 26 ms              | 3,2 ms         |
| producción | 4×  | 10 / 16 / 17 ms                          | 89 de 90                  | 1                    | 26 ms              | 13,6 ms        |
| producción | 6×  | 15 / 18 / 19 ms                          | 89 de 90                  | 1                    | 31 ms              | 21 ms          |

### Dinero: dígito sostenido en Base gravable (40 dígitos)

| Modo       | CPU | Retraso por tecla (mediana / p95 / máx.) | Cuadros con letras nuevas | Máx. de golpe | Pantalla congelada | Hilo por tecla |
| ---------- | --- | ---------------------------------------- | ------------------------- | ------------- | ------------------ | -------------- |
| desarrollo | 1×  | 8 / 17 / 17 ms                           | 40 de 40                  | 1             | 30 ms              | 8,2 ms         |
| desarrollo | 4×  | **702 / 1.074 / 1.105 ms**               | **3 de 40**               | **17**        | **754 ms**         | **46 ms**      |
| producción | 1×  | 2 / 16 / 17 ms                           | 40 de 40                  | 1             | 30 ms              | 3 ms           |
| producción | 4×  | 10 / 17 / 17 ms                          | 39 de 40                  | 1             | 26 ms              | 13 ms          |

### Buscador de actividades: "comercio al por menor" (21 letras, una cada 60 ms)

| Modo       | CPU | Retraso por tecla (mediana / p95 / máx.) | Cuadros con letras nuevas | Máx. de golpe | Pantalla congelada | Hilo por tecla |
| ---------- | --- | ---------------------------------------- | ------------------------- | ------------- | ------------------ | -------------- |
| desarrollo | 1×  | 10 / 26 / 52 ms                          | 21 de 21                  | 1             | 52 ms              | 11,9 ms        |
| desarrollo | 4×  | **205 / 600 / 670 ms**                   | **9 de 21**               | **8**         | **670 ms**         | **50 ms**      |
| desarrollo | 6×  | **1.236 / 1.594 / 1.657 ms**             | **1 de 21**               | **12**        | **779 ms**         | **107 ms**     |
| producción | 1×  | 9 / 16 / 31 ms                           | 21 de 21                  | 1             | 31 ms              | 4,4 ms         |
| producción | 4×  | 11 / 37 / 47 ms                          | 20 de 21                  | 1             | 50 ms              | 19,6 ms        |
| producción | 6×  | 14 / 83 / **131 ms**                     | 19 de 21                  | 2             | 131 ms             | 30 ms          |

### A dónde se va el tiempo (desarrollo, 4×, Dirección)

Perfil de CPU durante la tecla sostenida, por tecla (el perfilador suma algo de costo propio):

| Zona                                                            | ms por tecla |
| --------------------------------------------------------------- | ------------ |
| React en modo desarrollo (`jsxDEV`, trazas de pila, `task.run`) | ~30          |
| Zod: reconstruir los validadores desde texto                    | 6,6          |
| Navegador (eventos, estilos, pintado)                           | 5,8          |
| El motor (cálculos encadenados y validación)                    | 1,6          |
| Componentes propios (sin contar React)                          | 0,7          |

- **Cada tecla redibuja 51 componentes**: el hook, los 15 campos del paso con sus controles, el stepper con sus 8 pasos, el pie y la carcasa. Solo cambió uno. En desarrollo React además dibuja todo dos veces (`StrictMode`) y guarda una traza de pila por cada elemento creado; por eso cada elemento de más pesa mucho más allí.
- **Los validadores de Zod se reconstruyen en cada tecla**: `validateRuntime` vuelve a hidratar los 75 schemas desde texto (`new Function`) cada vez, y en desarrollo dos veces por el `StrictMode`.
- **El motor no es el problema**: en Node, `resolveRuntime` + `validateRuntime` cuestan 0,3 ms por tecla (mediana) en este PC, unos 1–2 ms en uno 4–6 veces más lento.
- **El buscador** dibuja hasta 450 filas (botón y textos de cada una) con cada letra; en producción a 6× la primera letra deja la pantalla quieta 131 ms.

### Conclusión

- **En producción no hay tirones al sostener una tecla**, ni siquiera a 6×: cada letra sale en su propio cuadro. El único punto flojo es el buscador de actividades a 6× (una pausa de ~130 ms con las primeras letras).
- **En desarrollo sí, y fuertes**: en un PC como el del trabajo cada tecla cuesta 44–85 ms, más que los 33 ms entre repeticiones, así que las letras hacen fila y salen de a 40 o 65, con la pantalla congelada hasta 2 segundos. Es exactamente el síntoma.
- **El motivo no es un cálculo lento sino dibujar de más**: se redibuja el formulario entero por cada letra, y el modo desarrollo multiplica el costo de cada elemento dibujado.
- La carga hasta el modal de entrada tarda 0,6 s (1×), 1,1 s (4×) y 1,7 s (6×) en desarrollo. En producción, esta prueba marcó ~3 s, pero 2,5 s de eso fueron esperando al puente: el puerto de prueba (5185) no está en `VITE_PUENTE_ORIGENES` del dashboard. Con el puerto real no pasa.

## 3. Plan de arreglos

En orden. Cada paso se midió con los mismos escenarios antes de pasar al siguiente. Ninguno cambia lo que ve o declara el contribuyente. A7, A8 y A9 no estaban en el plan: salieron de volver a medir después de A1–A3, y se hicieron antes de A4. A10, A11 y A12 salieron de la medición final de A1–A9 (sección 4): están hechos, pero falta medirlos con 3 corridas (ver "Lo que falta", al final de la sección 4).

- [x] **A1. Hidratar cada validador de Zod una sola vez.** `hydrateFieldSchemas` guarda el resultado por el texto del schema, a nivel de módulo, igual que `compileCached` ya hace con los scripts (incluido el error, para no reintentar un schema roto en cada tecla). Mismos validadores y mismos avisos. _Espera:_ −6 ms por tecla en desarrollo a 4×. _Riesgo:_ bajo, los schemas de Zod son inmutables. _Se verifica con:_ `pnpm verify` y la medición. _Dio:_ el motor por tecla bajó de 0,30 a 0,15 ms en Node.
- [x] **A2. Redibujar solo los campos que cambian.** `SchemaField` pasa a `memo` y deja de recibir el `scope` entero (que es nuevo en cada tecla): recibe lo suyo ya resuelto (valor, visible, deshabilitado, calculado, recortado, obligatorio) y arma su propio `onChange` con `setValue`, el grupo y la repetición. Así, al escribir en Dirección se redibuja Dirección y no los otros 14 campos ni sus `<select>` con decenas de opciones. _Espera:_ la mayor ganancia (la mayoría de los ~30 ms de React). _Riesgo:_ que un campo deje de actualizarse si depende de algo que no le llega por props; por eso todo lo que lee del `scope` se le pasa explícito. _Se verifica con:_ la medición (componentes por tecla) y los flujos del medidor (modal de entrada, llenar Datos, avanzar, elegir actividad).
- [x] **A3. Que la carcasa no se redibuje con cada letra.** `memo` en `StepperBar` (con sus 8 pasos) y `TitleStep`: sus props (paso actual, títulos, colores) no cambian al escribir. _Espera:_ ~20 % del costo propio de los componentes. _Riesgo:_ bajo. _Dio, junto con A1 y A2:_ de 51 componentes redibujados por tecla a 15; en desarrollo a 4×, de 44 a 23 ms por tecla.
- [x] **A4. El buscador no frena la escritura.** La lista se calcula con `useDeferredValue` sobre lo escrito y se dibuja en un componente aparte con `memo`: la letra aparece al instante y la lista de hasta 450 filas se pone al día en segundo plano, sin trabar el teclado (React la interrumpe si llega otra letra). La lista sigue completa, sin límite de resultados. _Espera:_ el retraso de la primera letra baja de 131 ms a un cuadro en producción a 6×. _Riesgo:_ bajo; la lista se actualiza un instante después de la letra. _Al medir faltó algo:_ en desarrollo seguían pausas de 250–400 ms, porque React puede pausar entre un componente y otro pero no adentro de uno, y la lista armaba sus 450 filas dentro de un solo componente. Cada fila pasó a ser su propio componente con `memo` (`SearchSelectOption`): React pausa entre fila y fila, y al angostar la búsqueda las filas que siguen en la lista no se vuelven a dibujar. Y el buscador se vacía al cerrar y no al abrir: con la búsqueda diferida, al abrir se veía un instante la lista filtrada por la búsqueda anterior.
- [x] **A5. Para la demo en un PC lento, usar el build de producción.** Sin cambiar código: `pnpm build` y `pnpm preview` (mismo puerto 5175) pesan 3–4 veces menos por tecla que `pnpm dev`. El modo desarrollo siempre va a ser más pesado (`StrictMode` y los chequeos de React); no se quita el `StrictMode`.
- [ ] **A6. Diferir el recálculo del formulario: sin decidir.** El criterio era hacerlo si, después de A1–A4, el modo desarrollo a 6× seguía por encima de 33 ms por tecla. Con A1–A9 quedaron Dirección en 25 ms y Dinero en 32 ms (sección 4): por debajo, pero Dinero al límite, y en 3 corridas a 6× todavía juntó hasta 7 letras. Diferirlo lo arreglaría, pero arriesga que "Continuar" valide valores de una tecla atrás. Ver "Lo que falta".
- [x] **A7. Validar en cada tecla solo lo que se ve** _(agregado al medir)_. Con A1–A3 hechos, el perfil seguía mostrando a Zod con ~8 ms por tecla en desarrollo a 6×. No era hidratar: `validateRuntime` validaba los 75 campos en cada tecla y, por cada uno que reprobaba (casi todos, en un formulario a medio llenar), Zod armaba un `ZodError`, que es un `Error` con su traza de pila, para después tirarlo porque ese error todavía no se muestra. Ahora el hook valida en cada tecla solo las claves reveladas (`validateRuntime(model, snapshot, context, only)`), y lo que se revela al pulsar Siguiente, Continuar o Enviar se valida en ese momento. Los mismos errores en pantalla; los avisos del formulario mismo (`issues`) salen completos igual. `pnpm verify` suma 4 comprobaciones del filtro.
- [x] **A8. Que el pie, el encabezado y el banner no se redibujen con cada letra** _(agregado al medir)_. Contando los elementos de React creados en cada tecla salió que la mitad (72 de 150) eran de la carcasa: el pie con sus dos botones e íconos, el banner, el título y la línea que dice de dónde salió el formulario. `Footer`, `Banner`, `Header` e `IcaFormOrigin` pasan a `memo`, y el encabezado de la página (título y banner) a su propio componente con `memo`, `IcaPageHeader`. El pie necesitaba además que "Continuar" no cambiara con cada tecla: las funciones de los botones (Siguiente, Continuar, Enviar) leen el snapshot de un ref que se actualiza en cada commit; como un clic llega después del commit, leen lo mismo que se ve en pantalla. Y las claves de error de todos los pasos se arman al pulsar Enviar, no en cada tecla.
- [x] **A9. Que las filas que no cambian no se vuelvan a armar** _(agregado al medir)_. La grilla armaba en cada tecla los ~22 elementos del paso (filas y campos), aunque después el `memo` de cada campo los descartara. Cada fila pasa a ser su propio componente, `SchemaRow`, con `memo` y una comparación campo por campo: al escribir en Dirección solo se arma la fila de Dirección.
- [x] **A10. Abrir la lista de actividades sin congelar la pantalla** _(agregado al medir; falta medirlo con 3 corridas)_. Abrir el buscador armaba las 450 filas de golpe: 517 ms con la pantalla quieta en desarrollo a 4×, 833 ms a 6×, y 125–207 ms en producción. Ahora `SearchSelectList` dibuja primero 30 filas, más de las que caben en el modal, y las demás en segundo plano (`useDeferredValue` con valor inicial), interrumpibles si se escribe. En una corrida en desarrollo a 6×: primer cuadro a 204 ms y lista completa a 1,1 s.
- [x] **A11. Que la carcasa no se redibuje al escribir** _(agregado al medir; falta medirlo con 3 corridas)_. Con A1–A9 cada tecla seguía redibujando `IcaPageShell` y `WizardShell` (unos 28 elementos), porque el formulario iba como hijo de ellas y su api es nueva con cada tecla. Ahora la api va por contexto (`providers/schemaForm`, que leen `SchemaForm` y `SchemaIntroModal`), y la pantalla cargada es `templates/IcaWizard`, con `memo`, que recibe solo lo que no cambia al escribir.
- [x] **A12. Que la etiqueta del campo no se vuelva a armar con su valor** _(agregado al medir; falta medirlo con 3 corridas)_. La etiqueta, con su asterisco, sus unidades para el lector y su ayuda, pasa a `SchemaFieldLabel` con `memo`: al escribir cambia el valor, no la etiqueta. Con A11 y A12, en desarrollo: Dirección pasa de 9 a 7 componentes y de 80 a 42 elementos por tecla; Dinero, de 145 a 94 elementos.

Fuera de este plan: el simulador de FormMaker usa el mismo `hydrateFieldSchemas` sin caché y el mismo patrón de dibujo. Si se quiere, A1, A2 y A7 se llevan allá igual.

## 4. Resultados después de los arreglos

### Con A1–A9

Medido el 2026-12-02 con `node scripts/perf/medir.mjs --repeticiones=3`: cada fila es la mediana de 3 corridas. A10–A12 todavía no están medidos así.

**El síntoma, antes y después** (Dirección, desarrollo a 4×, lo más parecido al PC del trabajo): las letras salían de a 40 con la pantalla congelada 1,5 s; ahora sale cada una en su cuadro (89 de 90), con 13 ms de retraso. Cada tecla redibujaba 51 componentes y ahora 9, y el motor bajó de 0,30 a 0,10 ms por tecla.

- **Dirección:** resuelto en desarrollo a 4× y en producción. A 6× en desarrollo, alguna vez salen 2 letras juntas.
- **Dinero:** bien a 4× y en producción. A 6× en desarrollo sigue juntando letras (hasta 7): está al límite, 32 ms por tecla contra 33.
- **Buscador:** resuelto. A 4× en desarrollo, la mediana bajó de 205 a 11 ms por letra.

#### Dirección: tecla sostenida 3 s (90 letras)

| Modo       | CPU | Retraso por tecla (mediana / p95 / máx.) | Cuadros con letras nuevas | Máx. letras de golpe | Pantalla congelada | Hilo por tecla |
| ---------- | --- | ---------------------------------------- | ------------------------- | -------------------- | ------------------ | -------------- |
| desarrollo | 1×  | 3 / 17 / 17 ms                           | 90 de 90                  | 1                    | 20 ms              | 3,6 ms         |
| desarrollo | 4×  | 13 / 17 / 23 ms                          | 89 de 90                  | 1                    | 33 ms              | 16,3 ms        |
| desarrollo | 6×  | 19 / 66 / 75 ms                          | 72 de 90                  | 2                    | 74 ms              | 25,3 ms        |
| producción | 1×  | 7 / 17 / 17 ms                           | 90 de 90                  | 1                    | 32 ms              | 2 ms           |
| producción | 4×  | 9 / 16 / 17 ms                           | 89 de 90                  | 1                    | 23 ms              | 10,2 ms        |
| producción | 6×  | 8 / 17 / 17 ms                           | 89 de 90                  | 1                    | 27 ms              | 13,4 ms        |

#### Dinero: dígito sostenido en Base gravable (40 dígitos)

| Modo       | CPU | Retraso por tecla (mediana / p95 / máx.) | Cuadros con letras nuevas | Máx. de golpe | Pantalla congelada | Hilo por tecla |
| ---------- | --- | ---------------------------------------- | ------------------------- | ------------- | ------------------ | -------------- |
| desarrollo | 1×  | 4 / 17 / 17 ms                           | 40 de 40                  | 1             | 31 ms              | 4,3 ms         |
| desarrollo | 4×  | 17 / 31 / 33 ms                          | 38 de 40                  | 2             | 47 ms              | 20,7 ms        |
| desarrollo | 6×  | **107 / 291 / 311 ms**                   | **14 de 40**              | **7**         | **250 ms**         | 32,1 ms        |
| producción | 1×  | 2 / 17 / 17 ms                           | 40 de 40                  | 1             | 31 ms              | 2 ms           |
| producción | 4×  | 8 / 17 / 31 ms                           | 39 de 40                  | 1             | 32 ms              | 8,9 ms         |
| producción | 6×  | 9 / 17 / 17 ms                           | 39 de 40                  | 1             | 29 ms              | 14,2 ms        |

#### Buscador de actividades: "comercio al por menor" (21 letras)

| Modo       | CPU | Retraso por tecla (mediana / p95 / máx.) | Cuadros con letras nuevas | Máx. de golpe | Pantalla congelada | Hilo por tecla |
| ---------- | --- | ---------------------------------------- | ------------------------- | ------------- | ------------------ | -------------- |
| desarrollo | 1×  | 3 / 17 / 17 ms                           | 21 de 21                  | 1             | 31 ms              | 8,6 ms         |
| desarrollo | 4×  | 11 / 24 / 46 ms                          | 21 de 21                  | 1             | 50 ms              | 41,4 ms        |
| desarrollo | 6×  | 16 / 33 / 41 ms                          | 21 de 21                  | 1             | 55 ms              | 53,8 ms        |
| producción | 1×  | 8 / 15 / 16 ms                           | 21 de 21                  | 1             | 28 ms              | 4,3 ms         |
| producción | 4×  | 4 / 15 / 16 ms                           | 20 de 21                  | 1             | 43 ms              | 19,9 ms        |
| producción | 6×  | 5 / 19 / 37 ms                           | 20 de 21                  | 1             | 62 ms              | 29,5 ms        |

En el buscador, el hilo por tecla incluye la lista poniéndose al día en segundo plano: por eso pasa de 33 ms mientras las letras salen a tiempo.

#### Abrir la lista de actividades (una corrida, desde el clic)

| Modo       | CPU | Antes de A10 (toda la lista de golpe) | Con A10: primer cuadro / lista completa |
| ---------- | --- | ------------------------------------- | --------------------------------------- |
| desarrollo | 4×  | 517 ms                                | sin medir                               |
| desarrollo | 6×  | 833 ms                                | 204 ms / 1.141 ms                       |
| producción | 4×  | 125 ms                                | sin medir                               |
| producción | 6×  | 207 ms                                | sin medir                               |

### Lo que falta

1. **Medir A10–A12 con 3 corridas**, en desarrollo y en producción, y poner aquí sus tablas junto a las de A1–A9. Comandos:
   - desarrollo: `node scripts/perf/medir.mjs --repeticiones=3` con `pnpm dev`;
   - producción: `pnpm build` + `pnpm preview`.

   Con el buscador, `medir.mjs` imprime además la tabla "Abrir la lista de actividades", con el primer cuadro y la lista completa.

2. **Decidir si A11 y A12 se quedan.** Bajaron a la mitad los elementos por tecla, pero en una corrida en desarrollo a 6× el hilo por tecla apenas bajó:
   - Dirección: de 25,3 a 24,1 ms;
   - Dinero: de 32,1 a 30,5 ms.

   El perfil de CPU dice por qué: lo que queda por tecla es casi todo costo fijo. Es el navegador procesando la tecla, más la maquinaria de depuración de React (`task.run`, `createTask`); en producción el mismo caso cuesta 13–14 ms. Si con 3 corridas la ganancia queda dentro del ruido, A11 (el contexto y `IcaWizard`) es el candidato a deshacerse por lo que agrega; A12 es chico.

3. **Dinero en desarrollo a 6×** sigue al límite (~30 ms por tecla contra 33) y puede juntar letras. Hay tres opciones:
   - aceptarlo: a 4×, lo más parecido al PC del trabajo, y en producción no pasa;
   - usar el build de producción para la demo (A5);
   - hacer A6, con su riesgo.

Ya verificado con A1–A12 (2026-12-02):

- `pnpm verify` da 95/95, y pasan `pnpm lint` y `pnpm build`.
- El chunk inicial queda en 295 kB. El renderer, `IcaWizard` y `providers/schemaForm` siguen en el chunk de la declaración.
- Una prueba en el navegador, en desarrollo y en producción, recorrió:
  - los errores al pulsar Siguiente, Continuar y Enviar con campos vacíos, y que se van al llenarlos;
  - los calculados al teclear un importe, y Atrás sin perder lo escrito;
  - la lista de actividades: completa, filtrada, sin resultados, elegir, reabrir vacía y Escape.

  Pasó sin errores en la consola.

## Cómo volver a medir

Con la app corriendo (`pnpm dev`, o `pnpm build` + `pnpm preview`), desde `apps/taxpayer-portal`:

```bash
node scripts/perf/medir.mjs                      # los tres escenarios a 1x, 4x y 6x contra localhost:5175
node scripts/perf/medir.mjs --repeticiones=3     # la mediana de 3 corridas por fila (asi se midio la seccion 4)
node scripts/perf/medir.mjs --cpus=1             # en el PC del trabajo: sin freno, es el hardware real
node scripts/perf/medir.mjs --escenarios=direccion --cpus=4
node scripts/perf/teclaSostenida.mjs --escenario=dinero --cpu=4 --perfil-cpu   # una corrida, con todo el detalle y el perfil de CPU
pnpm exec tsx --tsconfig scripts/tsconfig.json scripts/perf/motor.ts           # el motor solo, en Node
```

- Los escenarios son `direccion`, `dinero` y `buscador` (sección 1). `medir.mjs` imprime la tabla y, con `--out=archivo.json`, guarda cada corrida completa. Con el buscador imprime además cuánto tarda en abrirse la lista de actividades (primer cuadro y lista completa).
- Busca Chrome o Edge en las rutas de siempre; si no lo encuentra, `--chrome=<ruta al .exe>`.
- Usa un perfil de Chrome nuevo en la carpeta temporal en cada corrida y lo borra al terminar: no toca el navegador de uno, y siempre carga el ICA de fábrica (Villeta, `?c=25875`).
- Los nombres de campo (`direccion`, `total_ingresos_nacionales`, `actividad`) son los del ICA de fábrica.
- Dice solo si midió desarrollo o producción. Los elementos de React por tecla salen solo en desarrollo: en producción React no lleva esa cuenta.
- Una corrida suelta puede traer un hueco de más por algo ajeno a la app; para comparar antes y después, `--repeticiones=3`.
- Limitaciones: Chrome sin ventana y la CPU frenada se parecen al PC lento pero no son él (el disco, la GPU y la memoria no se frenan). La medición que manda es la del PC real con `--cpus=1`. El gancho que cuenta los componentes suma un poco de costo propio, igual antes y después.
