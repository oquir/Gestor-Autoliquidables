import { generarFechasPorDefecto } from '@shared/lib/form-runtime';
import type { FechasMaximasPresentacion, ValorAnual } from '@shared/types';

// MOCKS: fechas maximas y valores anuales, sin endpoint; el diseno falla abierto (sin tabla no hay mora ni sancion, no se bloquea el campo).

// Reemplaza: endpoint de fechas maximas por municipio; hoy devuelve la tabla generada por defecto del motor.
export function fechasMaximasMock(anioActual: number): FechasMaximasPresentacion {
    return generarFechasPorDefecto(anioActual);
}

// Reemplaza: endpoint de UVT/SMMLV; la UVT es el respaldo que el propio script de sancion ya trae, el SMMLV va en 0 porque nadie lo usa aqui.
export function valoresAnualesMock(anioActual: number): ValorAnual[] {
    return [{ anio: anioActual, uvt: 52_374, smmlv: 0 }];
}
