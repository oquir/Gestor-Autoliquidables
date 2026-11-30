import { useEffect, useState } from 'react'
import { bootLocalDb } from '../../lib'
import { useFormStore } from '../../store'

// Arranca el almacenamiento local (IndexedDB, con la copia unica desde localStorage) y llena con lo
// guardado lo que el store lee de ahi (los bancos del simulador). Devuelve true cuando ya se puede
// leer: App no pinta nada ni busca el borrador antes. bootLocalDb es idempotente (StrictMode monta
// dos veces) y nunca rechaza: si IndexedDB falla cae a localStorage o a ninguno.
export function useLocalDbBoot(): boolean {
  const [isReady, setReady] = useState<boolean>(false)

  useEffect(() => {
    let isCurrent: boolean = true

    void bootLocalDb().then(() => {
      if (!isCurrent) return
      useFormStore.getState().hydrateBanks()
      setReady(true)
    })

    return () => {
      isCurrent = false
    }
  }, [])

  return isReady
}
