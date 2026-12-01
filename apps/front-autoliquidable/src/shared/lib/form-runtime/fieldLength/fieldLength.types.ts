// La forma exportada: el tope sale ademas como clave propia. El input lo necesita como numero, y
// adentro del texto del schema no hay como leerlo sin ponerse a parsearlo.
export interface LengthLimitedField {
    type: string;
    maxLength?: number;
}
