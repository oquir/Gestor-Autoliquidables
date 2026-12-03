import { createContext } from 'react'
import type { SchemaFormApi } from '../../types'

// La api del formulario para el renderer (SchemaForm y el modal de entrada). Va por contexto y no
// por props para que la carcasa del asistente, que envuelve al formulario, no se redibuje con cada
// tecla (docs/Rendimiento.md). La provee la pagina con <SchemaFormContext value={...}>.
const SchemaFormContext = createContext<SchemaFormApi | null>(null)

export default SchemaFormContext
