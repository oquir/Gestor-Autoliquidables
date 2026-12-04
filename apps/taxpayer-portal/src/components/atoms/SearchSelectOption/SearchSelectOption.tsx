import { memo } from 'react'
import { formatTarifa } from './SearchSelectOption.utils'
import type { SearchSelectOptionProps } from './SearchSelectOption.types'

// Una fila de la lista del buscador. Con memo y aparte: al angostar la busqueda, las filas que
// siguen en la lista no se vuelven a dibujar, y React puede pausar entre una fila y otra si llega
// una letra (docs/Rendimiento.md).
const SearchSelectOption = ({
  option,
  selected,
  showsTarifa,
  onChoose,
}: SearchSelectOptionProps) => (
  <li className={selected ? 'bg-[var(--sel-light)]' : undefined}>
    {/* La elegida se dice (aria-current) y se ve con una marca, no solo con color. */}
    <button
      type="button"
      aria-current={selected ? 'true' : undefined}
      onClick={() => onChoose(option)}
      className="flex w-full items-start justify-between gap-3 px-5 py-3 text-left transition-colors hover:cursor-pointer hover:bg-gray-25"
    >
      <span className="flex min-w-0 items-start gap-2">
        {selected && (
          <span aria-hidden="true" className="shrink-0 text-sm font-bold text-[var(--sel-base)]">
            ✓
          </span>
        )}
        <span className="min-w-0">
          {option.code && (
            <span className="block text-xs font-semibold text-slate-500">{option.code}</span>
          )}
          <span className="block text-sm text-slate-800">{option.label}</span>
        </span>
      </span>
      {option.tarifa !== undefined ? (
        <span className="shrink-0 rounded-full bg-gray-25 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
          {formatTarifa(option.tarifa)}
        </span>
      ) : (
        showsTarifa && (
          <span className="shrink-0 rounded-full bg-gray-25 px-2 py-0.5 text-[11px] font-medium text-slate-500">
            sin tarifa
          </span>
        )
      )}
    </button>
  </li>
)

export default memo(SearchSelectOption)
