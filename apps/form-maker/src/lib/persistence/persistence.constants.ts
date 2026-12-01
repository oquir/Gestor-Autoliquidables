// Version de la forma del borrador; cada subida lleva su paso en persistence.migrations. 2
// formScript, 3 formula a script, 4 efectos a script, 5 sin almacen, 6 Tailwind a CSS, 7 {campo} a
// {{campo}}, 8 catalogo inferido de la ruta a dataSource.
export const DRAFT_SCHEMA_VERSION: number = 8

// El almacenamiento del navegador es uno por origen y lo comparten los disenos de PDF, que con
// base64 son lo que mas pesa. Exportar es la salida que no pierde nada.
export const DRAFT_QUOTA_MESSAGE: string =
  'No cupo en el almacenamiento del navegador. Exporta el formulario para no perder los cambios.'

export const DRAFT_SAVE_FAILED_MESSAGE: string =
  'El navegador no dejó guardar el borrador. Exporta el formulario para no perder los cambios.'
