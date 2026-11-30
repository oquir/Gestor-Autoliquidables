import { type CSSProperties, useEffect, useId, useState } from 'react'
import { InfoCircle } from 'reicon-react'
import {
  TOOLTIP_ANCHOR_CLASSES,
  TOOLTIP_SURFACE_CLASSES,
  TOOLTIP_TEXT_CLASSES,
} from '../../../constants'
import { RichTextView } from '../../atoms'
import { TRIGGER_CLASSES } from './PreviewTooltip.constants'
import type { PreviewTooltipProps } from './PreviewTooltip.types'

// La ayuda de un campo (field.tooltip). Se abre al pasar el mouse o al tocar el boton. El contenido
// esta siempre en el DOM y describe al boton (aria-describedby), asi el lector lo dice al llegar sin
// tener que abrirlo. Escape la cierra aunque se haya abierto con el mouse (WCAG 1.4.13).
export function PreviewTooltip({ tooltip, label }: PreviewTooltipProps) {
  const [pinned, setPinned] = useState<boolean>(false)
  const [hovered, setHovered] = useState<boolean>(false)
  const contentId: string = useId()
  const isOpen: boolean = pinned || hovered

  useEffect(() => {
    if (!isOpen) return

    function onKeyDown(event: KeyboardEvent): void {
      if (event.key !== 'Escape') return
      setPinned(false)
      setHovered(false)
    }

    window.addEventListener('keydown', onKeyDown)

    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen])

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        aria-label={`Ayuda sobre ${label}`}
        aria-expanded={pinned}
        aria-describedby={contentId}
        onClick={() => setPinned((open) => !open)}
        onBlur={() => setPinned(false)}
        className={TRIGGER_CLASSES}
      >
        <InfoCircle size={13} />
      </button>

      <span
        id={contentId}
        className={`absolute z-30 ${isOpen ? 'block' : 'hidden'} ${
          TOOLTIP_ANCHOR_CLASSES[tooltip.position]
        } ${TOOLTIP_SURFACE_CLASSES}`}
        style={tooltip.styles as CSSProperties}
      >
        <RichTextView content={tooltip.content} className={TOOLTIP_TEXT_CLASSES} />
      </span>
    </span>
  )
}
