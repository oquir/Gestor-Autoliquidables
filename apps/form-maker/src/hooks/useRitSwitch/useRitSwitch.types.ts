import type { RitFormType } from '../../types'

export interface UseRitSwitchResult {
  // null fuera del RIT: no hay a que cambiar.
  current: RitFormType | null
  isSwitching: boolean
  switchTo: (target: RitFormType) => Promise<void>
}
