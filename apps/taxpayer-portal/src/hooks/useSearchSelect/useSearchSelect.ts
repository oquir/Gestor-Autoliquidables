import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import type { CatalogOption } from '../../types'
import type { UseSearchSelectParams, UseSearchSelectResult } from './useSearchSelect.types'
import { filterOptions, findSelected, keepTabInside } from './useSearchSelect.utils'

// El modal del search_select; existe en vez de un select nativo porque montar 425+ opciones x 15 repeticiones seria lo caro.
const useSearchSelect = ({
  options,
  value,
  onChange,
}: UseSearchSelectParams): UseSearchSelectResult => {
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const [query, setQuery] = useState<string>('')
  const searchRef = useRef<HTMLInputElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDialogElement>(null)

  const selected: CatalogOption | null = findSelected(options, value)
  // La lista sigue a lo buscado con useDeferredValue: cada letra sale al instante en el buscador y
  // la lista, de hasta 450 filas, se pone al dia en segundo plano, y React deja ese trabajo a medias
  // si llega otra letra. Filtrar y dibujar la lista en cada tecla era lo que trababa la escritura en
  // un PC lento (docs/Rendimiento.md).
  const searched: string = useDeferredValue(query)
  // Cerrado no se filtra nada: es justamente lo que evita las 6.375 opciones montadas de golpe.
  const results: CatalogOption[] = useMemo(
    () => (isOpen ? filterOptions(options, searched) : []),
    [isOpen, options, searched],
  )

  // Cada apertura arranca con el buscador limpio, no con lo que se tipeo la vez anterior. Se limpia
  // al cerrar y no al abrir: lo buscado va un paso atras, y limpiando al abrir la lista se veria un
  // instante filtrada por la busqueda anterior con el buscador ya vacio.
  const close = useCallback(() => {
    setIsOpen(false)
    setQuery('')
  }, [])

  // Estable mientras se escribe: la lista, con memo, no se vuelve a dibujar por ella.
  const choose = useCallback(
    (option: CatalogOption) => {
      onChange(option.id)
      close()
    },
    [onChange, close],
  )

  useEffect(() => {
    if (!isOpen) return

    // Por ref y no con autoFocus, que el lint de accesibilidad prohibe en general.
    searchRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') close()
      else if (event.key === 'Tab') keepTabInside(event, panelRef.current)
    }

    window.addEventListener('keydown', onKeyDown)
    const trigger: HTMLButtonElement | null = triggerRef.current

    // Al cerrar (elegir, Cancelar o Escape) el foco vuelve al boton: si no, queda en el body y
    // quien usa teclado o lector pierde el lugar.
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      trigger?.focus()
    }
  }, [isOpen, close])

  return {
    isOpen,
    query,
    searchRef,
    triggerRef,
    panelRef,
    selected,
    searched,
    results,
    open: () => setIsOpen(true),
    close,
    setQuery,
    choose,
  }
}

export default useSearchSelect
