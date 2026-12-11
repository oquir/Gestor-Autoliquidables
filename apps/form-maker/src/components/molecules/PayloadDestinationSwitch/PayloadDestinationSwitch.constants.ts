import type { PayloadDestinationOption } from './PayloadDestinationSwitch.types'

const CONTRACT_DESTINATION: PayloadDestinationOption = {
  destination: 'contract',
  label: 'Contrato',
  hint: 'Va a una propiedad del objeto que recibe la API.',
}

const EXCLUDED_DESTINATION: PayloadDestinationOption = {
  destination: 'excluded',
  label: 'Excluido',
  hint: 'No viaja: solo sirve dentro del formulario.',
}

export const DECLARATION_DESTINATIONS: PayloadDestinationOption[] = [
  CONTRACT_DESTINATION,
  {
    destination: 'concept',
    label: 'Concepto',
    hint: 'Va en la lista de conceptos, para lo que el contrato no contempla.',
  },
  EXCLUDED_DESTINATION,
]

// El backend del RIT no recibe conceptos: en su lugar, los documentos adjuntos.
export const RIT_DESTINATIONS: PayloadDestinationOption[] = [
  CONTRACT_DESTINATION,
  {
    destination: 'attachment',
    label: 'Adjunto',
    hint: 'Va en la lista de documentos adjuntos, con su tipo de documento.',
  },
  EXCLUDED_DESTINATION,
]

export const SWITCH_ITEM_DISABLED_CLASSES: string =
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-fg-muted'
