import type { CSSProperties } from 'react'
import { RowDownIcon } from '../../icons'
import { useThemeContext } from '../../../providers/theme'
import type { SearchSelectProps } from './SearchSelect.types'
import useSearchSelect from '../../../hooks/useSearchSelect'
import SearchSelectList from '../SearchSelectList'
import { optionText } from './SearchSelect.utils'

// Un buscador en modal, no un desplegable: el catalogo trae 425+ opciones y el campo se repite hasta 15 veces.
const SearchSelect = ({
  inputId,
  errorAttributes,
  label,
  placeholder,
  options,
  value,
  disabled,
  invalid,
  showsTarifa,
  onChange,
}: SearchSelectProps) => {
  const { colors } = useThemeContext()
  const {
    isOpen,
    query,
    searchRef,
    triggerRef,
    panelRef,
    selected,
    searched,
    results,
    open,
    close,
    setQuery,
    choose,
  } = useSearchSelect({ options, value, onChange })

  const paleta = {
    '--sel-base': colors.base,
    '--sel-light': colors.light,
  } as CSSProperties

  return (
    <>
      <button
        ref={triggerRef}
        id={inputId}
        {...errorAttributes}
        type="button"
        disabled={disabled}
        onClick={open}
        style={paleta}
        className={[
          'flex w-full items-center justify-between gap-2 rounded-md bg-gray-25 px-3 py-2',
          'text-left text-sm transition hover:cursor-pointer',
          'disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-gray-500',
          invalid ? 'border-[1px] border-rose-500' : 'border-[0px]',
        ].join(' ')}
      >
        <span className={`truncate ${selected ? 'text-slate-800' : 'text-zinc-400'}`}>
          {selected ? optionText(selected) : (placeholder ?? 'Buscar…')}
        </span>
        <RowDownIcon className="h-3 w-3 shrink-0 text-slate-400" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          {/* Modal de verdad: Tab da la vuelta adentro y al cerrar el foco vuelve al boton (useSearchSelect). */}
          <dialog
            ref={panelRef}
            open
            aria-modal="true"
            aria-label={`Buscar ${label}`}
            style={paleta}
            className="static flex max-h-[80vh] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-white p-0 shadow-2xl"
          >
            <header className="shrink-0 bg-[var(--sel-base)] px-5 py-4">
              <h2 className="text-base font-semibold text-white">Buscar {label}</h2>
              <p className="text-xs text-white/80">Seleccione una opción del catálogo</p>
            </header>

            <div className="shrink-0 border-b border-gray-55 p-4">
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por código o descripción…"
                aria-label={`Buscar ${label}`}
                className="w-full rounded-md bg-gray-25 px-3 py-2 text-sm text-slate-800 outline-none placeholder:text-zinc-400"
              />
            </div>

            <SearchSelectList
              results={results}
              searched={searched}
              selectedId={selected?.id}
              showsTarifa={showsTarifa}
              onChoose={choose}
            />

            <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-gray-55 px-4 py-3">
              {/* Se anuncia al filtrar: quien no ve sabe cuantas quedan. */}
              <span aria-live="polite" className="text-[11px] text-slate-500">
                {results.length} de {options.length}
              </span>
              <button
                type="button"
                onClick={close}
                className="rounded-md bg-secondary px-3 py-1.5 text-xs text-gray-45 transition-colors hover:cursor-pointer hover:bg-gray-200"
              >
                Cancelar
              </button>
            </footer>
          </dialog>
        </div>
      )}
    </>
  )
}

export default SearchSelect
