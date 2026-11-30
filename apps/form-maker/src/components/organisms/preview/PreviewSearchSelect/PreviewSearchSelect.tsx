/* eslint-disable react-hooks/refs -- falso positivo: el hook devuelve refs junto a valores comunes */
import { Check, Magnifier } from 'reicon-react'
import { usePreviewSearchSelect } from '../../../../hooks/usePreviewSearchSelect/usePreviewSearchSelect'
import {
  FOOTER_BUTTON_CLASSES,
  FOOTER_CLASSES,
  OPTION_BUTTON_CLASSES,
  OVERLAY_CLASSES,
  PANEL_CLASSES,
  SEARCH_INPUT_CLASSES,
  TARIFA_BADGE_CLASSES,
  TARIFA_MISSING_CLASSES,
  TRIGGER_BASE_CLASSES,
  TRIGGER_IDLE_CLASSES,
  TRIGGER_INVALID_CLASSES,
} from './PreviewSearchSelect.constants'
import type { PreviewSearchSelectProps } from './PreviewSearchSelect.types'
import { formatTarifa, optionText } from './PreviewSearchSelect.utils'

export function PreviewSearchSelect({
  inputId,
  errorAttributes,
  label,
  options,
  value,
  disabled,
  invalid,
  showsTarifa,
  placeholder,
  onChange,
}: PreviewSearchSelectProps) {
  const search = usePreviewSearchSelect({ options, value, onChange })

  return (
    <>
      <button
        ref={search.triggerRef}
        id={inputId}
        {...errorAttributes}
        type="button"
        disabled={disabled}
        onClick={search.open}
        className={`${TRIGGER_BASE_CLASSES} ${invalid ? TRIGGER_INVALID_CLASSES : TRIGGER_IDLE_CLASSES}`}
      >
        <span className={`truncate ${search.selected ? 'text-fg' : 'text-fg-muted'}`}>
          {search.selected ? optionText(search.selected) : (placeholder ?? 'Buscar…')}
        </span>
        <Magnifier size={14} weight="Filled" />
      </button>

      {search.isOpen && (
        <div className={OVERLAY_CLASSES}>
          <div
            ref={search.panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Buscar ${label}`}
            className={PANEL_CLASSES}
          >
            <header className="shrink-0 bg-brand px-5 py-4">
              <h2 className="text-base font-semibold text-white">Buscar {label}</h2>
              <p className="text-xs text-white/80">Seleccioná una opción del catálogo</p>
            </header>

            <div className="relative shrink-0 border-b border-border p-4">
              <span className="pointer-events-none absolute top-1/2 left-7 -translate-y-1/2 text-fg-muted">
                <Magnifier size={14} weight="Filled" />
              </span>
              <input
                ref={search.searchRef}
                value={search.query}
                onChange={(event) => search.setQuery(event.target.value)}
                placeholder="Buscar por código o descripción…"
                aria-label={`Buscar ${label}`}
                className={SEARCH_INPUT_CLASSES}
              />
            </div>

            {search.results.length === 0 ? (
              <p className="flex-1 px-5 py-6 text-sm text-fg-subtle">
                No encontré ninguna opción para “{search.query}”.
              </p>
            ) : (
              <ul className="min-h-0 flex-1 list-none divide-y divide-border overflow-auto">
                {search.results.map((option) => {
                  const isChosen: boolean = option.id === search.selected?.id

                  return (
                    <li key={option.id} className={isChosen ? 'bg-brand-surface' : undefined}>
                      {/* La elegida se dice (aria-current) y se ve con una marca, no solo con color. */}
                      <button
                        type="button"
                        aria-current={isChosen ? 'true' : undefined}
                        onClick={() => search.choose(option)}
                        className={OPTION_BUTTON_CLASSES}
                      >
                        {isChosen && (
                          <Check
                            size={14}
                            weight="Filled"
                            aria-hidden
                            className="shrink-0 text-brand-fg"
                          />
                        )}
                        <span className="min-w-0 flex-1">
                          {option.code && (
                            <span className="block text-xs font-semibold text-success">
                              {option.code}
                            </span>
                          )}
                          <span className="block text-sm text-fg">{option.label}</span>
                        </span>
                        {option.tarifa !== undefined ? (
                          <span className={TARIFA_BADGE_CLASSES}>
                            {formatTarifa(option.tarifa)}
                          </span>
                        ) : (
                          showsTarifa && <span className={TARIFA_MISSING_CLASSES}>sin tarifa</span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}

            <footer className={FOOTER_CLASSES}>
              {/* Se anuncia al filtrar: quien no ve sabe cuantas quedan. */}
              <span aria-live="polite" className="text-[11px] text-fg-subtle">
                {search.results.length} de {options.length}
              </span>
              <button type="button" onClick={search.close} className={FOOTER_BUTTON_CLASSES}>
                Cancelar
              </button>
            </footer>
          </div>
        </div>
      )}
    </>
  )
}
