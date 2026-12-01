import type { FormularioPublicado } from '@autoliquidables/puente-local'
import { formatPublished } from '../../../../lib/puente'

interface PublicationStatusProps {
  publication: FormularioPublicado | undefined
  /** La base compartida todavía no ha respondido. */
  loading: boolean
}

/** Lo último que FormMaker publicó para este formulario del municipio, que es lo que carga el consumidor. */
export default function PublicationStatus({ publication, loading }: PublicationStatusProps) {
  if (loading) return null

  return (
    <span className="mt-0.5 block text-xs font-normal text-fg-muted">
      {publication
        ? `Publicado el ${formatPublished(publication.publicadoEn)} · versión ${publication.version}`
        : 'Sin formulario publicado'}
    </span>
  )
}
