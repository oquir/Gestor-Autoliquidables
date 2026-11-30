// Igual a la clase h-6: la lista virtual divide el scroll por este numero. 24 y no 20 (2026-11-30):
// el boton de plegar de cada fila tiene que medir 24x24 (WCAG 2.5.8) y las filas van pegadas, asi
// que no hay espacio alrededor que lo compense.
export const JSON_ROW_HEIGHT_PX: number = 24

// Filas de mas arriba y abajo, para que un scroll rapido no muestre el hueco.
export const JSON_ROW_OVERSCAN: number = 30

// Lo que se pinta antes de la primera medida.
export const JSON_INITIAL_ROW_COUNT: number = 80
