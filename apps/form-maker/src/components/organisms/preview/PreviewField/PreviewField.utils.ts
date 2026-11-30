import type { PreviewErrorAttributes, PreviewFieldIds } from '../../../../types'

// Los nombres de campo son slugs con guion bajo: el guion de la repeticion no puede chocar con otro
// nombre.
export function previewFieldIds(name: string, itemIndex?: number): PreviewFieldIds {
  const input: string =
    itemIndex === undefined ? `preview-${name}` : `preview-${name}-${itemIndex + 1}`

  return { input, label: `${input}-label`, error: `${input}-error` }
}

// Los que son varias opciones: no hay un control al que apunte un <label for>, asi que la etiqueta
// nombra al grupo con aria-labelledby.
export function isOptionGroup(type: string): boolean {
  return type === 'radio_group' || type === 'checkbox_group' || type === 'toggle_group'
}

export function errorAttributes(
  ids: PreviewFieldIds,
  error: string | undefined,
): PreviewErrorAttributes {
  return error ? { 'aria-invalid': true, 'aria-describedby': ids.error } : {}
}
