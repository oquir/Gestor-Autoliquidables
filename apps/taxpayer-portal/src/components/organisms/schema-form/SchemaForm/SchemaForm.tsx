import { visibleSteps } from '../../../../lib/form-runtime'
import { useSchemaFormContext } from '../../../../providers/schemaForm'
import type { ExportedStep, SchemaFormApi } from '../../../../types'
import SchemaStep from '../SchemaStep'
import type { SchemaFormProps } from './SchemaForm.types'

// El renderer entero: dibuja el paso activo; navegacion, validacion y envio son del proceso. La api
// llega por contexto y no por props: asi la carcasa que lo envuelve no se redibuja con cada tecla.
const SchemaForm = ({ stepIndex }: SchemaFormProps) => {
  const api: SchemaFormApi = useSchemaFormContext()
  const step: ExportedStep | undefined = visibleSteps(api.model)[stepIndex]

  if (!step) return null

  return <SchemaStep step={step} api={api} />
}

export default SchemaForm
