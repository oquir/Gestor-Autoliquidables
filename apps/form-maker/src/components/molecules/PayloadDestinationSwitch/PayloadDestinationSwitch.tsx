import { Tooltip } from '../../atoms/Tooltip'
import {
  SWITCH_ITEM_ACTIVE_CLASSES,
  SWITCH_ITEM_BASE_CLASSES,
  SWITCH_ITEM_INACTIVE_CLASSES,
  SWITCH_TRACK_CLASSES,
} from '../../../constants/uiClasses'
import {
  DECLARATION_DESTINATIONS,
  RIT_DESTINATIONS,
  SWITCH_ITEM_DISABLED_CLASSES,
} from './PayloadDestinationSwitch.constants'
import type { PayloadDestinationSwitchProps } from './PayloadDestinationSwitch.types'

export function PayloadDestinationSwitch({
  destination,
  isRit,
  disabledReasons,
  onChange,
}: PayloadDestinationSwitchProps) {
  return (
    <div className={SWITCH_TRACK_CLASSES}>
      {(isRit ? RIT_DESTINATIONS : DECLARATION_DESTINATIONS).map((item) => {
        const isActive: boolean = destination === item.destination
        const disabledReason: string | undefined = disabledReasons[item.destination]

        return (
          <Tooltip key={item.destination} content={disabledReason ?? item.hint}>
            <span className="flex flex-1">
              <button
                type="button"
                onClick={() => onChange(item.destination)}
                disabled={disabledReason !== undefined}
                aria-pressed={isActive}
                className={`${SWITCH_ITEM_BASE_CLASSES} ${SWITCH_ITEM_DISABLED_CLASSES} ${
                  isActive ? SWITCH_ITEM_ACTIVE_CLASSES : SWITCH_ITEM_INACTIVE_CLASSES
                }`}
              >
                {item.label}
              </button>
            </span>
          </Tooltip>
        )
      })}
    </div>
  )
}
