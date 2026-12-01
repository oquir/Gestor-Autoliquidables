import { visibleSteps } from '../../../../lib/form-runtime'
import type { ExportedStep } from '../../../../types'
import SchemaStep from '../SchemaStep'
import type { SchemaFormApi } from '../../../../types'

// El renderer entero: dibuja el paso activo; navegacion, validacion y envio son del proceso. El
// indice cuenta solo los pasos visibles: uno oculto no se dibuja nunca.
const SchemaForm = ({ api, stepIndex }: { api: SchemaFormApi; stepIndex: number }) => {
  const step: ExportedStep | undefined = visibleSteps(api.model)[stepIndex]

  if (!step) return null

  return <SchemaStep step={step} api={api} />
}

export default SchemaForm
