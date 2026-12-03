// El simbolo por mil se lee como un porcentaje en pantalla, y son ordenes de magnitud distintos.
export function formatTarifa(tarifa: number): string {
  return `${tarifa}X1000`
}
