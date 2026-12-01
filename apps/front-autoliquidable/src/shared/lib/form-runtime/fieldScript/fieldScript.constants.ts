// Una referencia es {{campo}}: doble llave, un identificador y doble llave de cierre (antes era una
// sola, y un objeto literal de una linea como { a } se confundia con una). Entre medio se toleran
// espacios y tabulaciones pero nunca un salto de linea. Lleva la bandera sticky porque se prueba en
// una posicion concreta, no se busca por el texto. El consumidor ejecuta `compiled`, donde ya no
// queda ninguna: esto solo sirve si algun dia recompila un `source`.
export const REF_PATTERN: RegExp = /\{\{[ \t]*([A-Za-z_][A-Za-z0-9_]*)[ \t]*\}\}/y;
