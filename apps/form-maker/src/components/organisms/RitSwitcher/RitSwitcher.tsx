import { useId } from 'react'
import { AngleDown2 } from 'reicon-react'
import { RIT_FORM_TYPES } from '../../../constants'
import { useRitSwitch } from '../../../hooks'
import type { RitFormType } from '../../../types'
import { Tooltip } from '../../atoms'
import {
  CHEVRON_CLASSES,
  LABEL_CLASSES,
  SELECT_CLASSES,
  WRAPPER_CLASSES,
} from './RitSwitcher.constants'

export function RitSwitcher() {
  const { current, isSwitching, switchTo } = useRitSwitch()
  // El panel derecho y el menu Mas del celular pueden montarlo a la vez.
  const selectId: string = useId()

  if (current === null) return null

  return (
    <div className={WRAPPER_CLASSES}>
      <label htmlFor={selectId} className={LABEL_CLASSES}>
        Trámite del RIT
      </label>
      <Tooltip content="Cada trámite se guarda, se exporta y se publica aparte.">
        <div className="relative">
          <select
            id={selectId}
            value={current}
            disabled={isSwitching}
            onChange={(event) => void switchTo(event.target.value as RitFormType)}
            className={SELECT_CLASSES}
          >
            {RIT_FORM_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label.replace('RIT · ', '')}
              </option>
            ))}
          </select>
          <AngleDown2 size={14} className={CHEVRON_CLASSES} />
        </div>
      </Tooltip>
    </div>
  )
}
