import { memo, useDeferredValue } from 'react'
import SearchSelectOption from '../../atoms/SearchSelectOption'
import type { CatalogOption } from '../../../types'
import { PRIMERAS_FILAS } from './SearchSelectList.constants'
import type { SearchSelectListProps } from './SearchSelectList.types'

// La lista del buscador, aparte y con memo: mientras se escribe, sus props no cambian hasta que
// la busqueda diferida se pone al dia, asi que cada letra no vuelve a dibujar hasta 450 filas.
const SearchSelectList = ({
  results,
  searched,
  selectedId,
  showsTarifa,
  onChoose,
}: SearchSelectListProps) => {
  // Al abrir se dibujan primero las filas que caben en pantalla y las demas en segundo plano:
  // armar las 450 de golpe dejaba la pantalla quieta medio segundo en un PC lento
  // (docs/Rendimiento.md). Despues de abrir, results ya cambia en segundo plano y se sigue tal cual.
  const shown: CatalogOption[] = useDeferredValue(results, results.slice(0, PRIMERAS_FILAS))

  if (shown.length === 0) {
    return (
      <p className="flex-1 px-5 py-6 text-sm text-slate-500">
        No se encontró ninguna opción para “{searched}”.
      </p>
    )
  }

  return (
    <ul className="min-h-0 flex-1 list-none divide-y divide-gray-55 overflow-auto">
      {shown.map((option) => (
        <SearchSelectOption
          key={option.id}
          option={option}
          selected={option.id === selectedId}
          showsTarifa={showsTarifa}
          onChoose={onChoose}
        />
      ))}
    </ul>
  )
}

export default memo(SearchSelectList)
