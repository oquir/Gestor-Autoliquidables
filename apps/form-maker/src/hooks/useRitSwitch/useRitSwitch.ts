import { useState } from 'react'
import { toast } from 'sonner'
import { isRitFormType, loadRitDraft, parkRitDraft, saveDraftOrWarn } from '../../lib'
import { useFormStore } from '../../store'
import type { DraftLoad, DraftSaveResult, RitFormType } from '../../types'
import { RIT_SWITCH_FAILED_TITLE } from './useRitSwitch.constants'
import type { UseRitSwitchResult } from './useRitSwitch.types'

// Cambiar de tramite del RIT sin salir del formulario: un municipio con RIT publica los tres. El
// abierto se aparta en su clave (lib/persistence) y el elegido sale de la suya o, si nunca se
// abrio, de su plantilla de fabrica. Cada tramite sigue siendo su propio borrador y su propio
// export; deshacer no cruza de un tramite a otro (restoreDraft y completeSetup limpian el
// historial).
export function useRitSwitch(): UseRitSwitchResult {
  const formType = useFormStore((state) => state.setupConfig.formType)
  const [isSwitching, setIsSwitching] = useState<boolean>(false)

  async function switchTo(target: RitFormType): Promise<void> {
    const { formSteps, introModal, formScript, setupConfig } = useFormStore.getState()
    const current = setupConfig.formType
    if (!isRitFormType(current) || current === target || isSwitching) return

    setIsSwitching(true)
    try {
      const parked: DraftSaveResult = await parkRitDraft(current, {
        formSteps,
        introModal,
        formScript,
        setupConfig,
      })
      if (!parked.ok) {
        toast.error(RIT_SWITCH_FAILED_TITLE, { description: parked.error })
        return
      }

      const stored: DraftLoad = loadRitDraft(target)
      const { restoreDraft, completeSetup } = useFormStore.getState()
      if (stored.status === 'ok') restoreDraft(stored.draft)
      else completeSetup({ formType: target, hasIntroModal: false, introModalSteps: 0 })

      // El abierto pasa a ser el elegido: recargar ahora tiene que volver a el.
      const next = useFormStore.getState()
      await saveDraftOrWarn(
        {
          formSteps: next.formSteps,
          introModal: next.introModal,
          formScript: next.formScript,
          setupConfig: next.setupConfig,
        },
        next.markSaved,
      )
    } finally {
      setIsSwitching(false)
    }
  }

  return {
    current: isRitFormType(formType) ? formType : null,
    isSwitching,
    switchTo,
  }
}
