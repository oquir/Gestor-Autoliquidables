import type { ApiBinding } from '../../types/field'
import type { PayloadDestination } from '../../types/payloadMapping'

export function destinationOf(binding: ApiBinding | undefined): PayloadDestination {
  if (binding?.kind === 'excluded') return 'excluded'
  if (binding?.kind === 'concept') return 'concept'
  if (binding?.kind === 'attachment') return 'attachment'

  return 'contract'
}

// El concepto y el adjunto arrancan sin id: el campo sale del contrato mientras se escribe.
export function offContractBinding(
  destination: Exclude<PayloadDestination, 'contract'>,
): ApiBinding {
  if (destination === 'concept') return { kind: 'concept' }
  if (destination === 'attachment') return { kind: 'attachment' }

  return { kind: 'excluded' }
}
