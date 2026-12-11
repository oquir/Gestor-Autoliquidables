import { useDroppable } from '@dnd-kit/core'
import { type CSSProperties, useState } from 'react'
import { Layers, Plus } from 'reicon-react'
import { arrayPaths, payloadSchemaFor } from '../../../lib'
import { useFormStore } from '../../../store'
import { CanvasRow } from '../CanvasRow'
import { GroupChecksEditor } from '../panels/GroupChecksEditor'
import {
  BAND_ACTION_CLASSES,
  BAND_CLASSES,
  BAND_DISSOLVE_CLASSES,
  BAND_INPUT_CLASSES,
  BAND_NUMBER_CLASSES,
  BAND_SUMMARY_CLASSES,
} from './RepeatableGroupBand.constants'
import type { RepeatableGroupBandProps } from './RepeatableGroupBand.types'
import { buildGroupSummary } from './RepeatableGroupBand.utils'
import { Tooltip } from '../../atoms'
import { ENTER_ROW_CLASSES } from '../../../constants'

export function RepeatableGroupBand({
  group,
  rows,
  linkedLabels,
  offsetY = 0,
  enterIndex,
  rowOffsets,
  onFieldContextMenu,
}: RepeatableGroupBandProps) {
  const updateGroup = useFormStore((state) => state.updateGroup)
  const addRowToGroup = useFormStore((state) => state.addRowToGroup)
  const removeGroup = useFormStore((state) => state.removeGroup)
  const isRowDragActive = useFormStore((state) => state.rowDrag !== null)
  const formType = useFormStore((state) => state.setupConfig.formType)
  const paths: string[] = arrayPaths(payloadSchemaFor(formType))
  // La configuracion del grupo va plegada: se toca casi nunca.
  const [isConfigOpen, setIsConfigOpen] = useState<boolean>(false)

  // Solo es zona de soltar mientras se arrastra una fila: asi no compite con las filas de adentro
  // por el drop de un campo.
  const { setNodeRef } = useDroppable({
    id: `band-${group.id}`,
    data: { bandGroupId: group.id },
    disabled: !isRowDragActive,
  })

  return (
    <li
      ref={setNodeRef}
      data-band-id={group.id}
      style={
        {
          transform: offsetY === 0 ? undefined : `translateY(${offsetY}px)`,
          '--enter-index': enterIndex,
        } as CSSProperties
      }
      className={`${BAND_CLASSES} ${enterIndex === undefined ? '' : ENTER_ROW_CLASSES} ${
        isRowDragActive
          ? 'transition-transform duration-200 ease-[cubic-bezier(0.34,1.6,0.5,1)]'
          : ''
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300">
          <Layers size={14} weight="Filled" />
          <span className="text-[11px] font-semibold uppercase tracking-wide">Repetible</span>
        </span>

        <input
          type="text"
          value={group.title}
          onChange={(event) => updateGroup(group.id, { title: event.target.value })}
          placeholder="Título del grupo"
          className={`${BAND_INPUT_CLASSES} min-w-0 flex-1`}
        />

        <span className={BAND_SUMMARY_CLASSES}>{buildGroupSummary(group)}</span>

        <button
          type="button"
          data-field-chrome
          onClick={() => addRowToGroup(group.id)}
          className={BAND_ACTION_CLASSES}
        >
          <span className="flex items-center gap-1">
            <Plus size={11} weight="Filled" /> Fila
          </span>
        </button>

        <button
          type="button"
          data-field-chrome
          onClick={() => setIsConfigOpen((open) => !open)}
          aria-expanded={isConfigOpen}
          className={BAND_ACTION_CLASSES}
        >
          {isConfigOpen ? '▾' : '▸'} Configurar
        </button>
      </div>

      {isConfigOpen && (
        <div className="flex flex-col gap-3 border-t border-border pt-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-slate-500 dark:text-neutral-400">
            <label className="flex items-center gap-1.5">
              Mínimo
              <input
                type="number"
                min={0}
                value={group.min}
                onChange={(event) => updateGroup(group.id, { min: Number(event.target.value) })}
                className={BAND_NUMBER_CLASSES}
              />
            </label>

            <label className="flex items-center gap-1.5">
              Máximo
              <input
                type="number"
                min={1}
                value={group.max}
                onChange={(event) => updateGroup(group.id, { max: Number(event.target.value) })}
                className={BAND_NUMBER_CLASSES}
              />
            </label>

            <label className="flex items-center gap-1.5">
              Arreglo del payload
              <select
                value={group.arrayPath ?? ''}
                onChange={(event) =>
                  updateGroup(group.id, { arrayPath: event.target.value || undefined })
                }
                className={BAND_INPUT_CLASSES}
              >
                <option value="">— Sin mapear —</option>
                {paths.map((path) => (
                  <option key={path} value={path}>
                    {path}[]
                  </option>
                ))}
              </select>
            </label>

            <span className="text-fg-muted">
              {group.arrayPath
                ? `Cada repetición es un ítem de ${group.arrayPath}[].`
                : 'Elegí el arreglo para poder mapear los campos de adentro.'}
            </span>
          </div>

          <GroupChecksEditor group={group} />

          {/* Disolver vive adentro: es destructivo y estaba a 20px de "+ Fila". */}
          <Tooltip content="Disolver el grupo (las filas se quedan)">
            <button
              type="button"
              onClick={() => removeGroup(group.id)}
              className={BAND_DISSOLVE_CLASSES}
            >
              Disolver el grupo
            </button>
          </Tooltip>
        </div>
      )}

      <ul className="grid list-none grid-cols-16 content-start gap-3">
        {rows.map((row) => (
          <CanvasRow
            key={row.id}
            row={row}
            linkedLabels={linkedLabels}
            offsetY={rowOffsets?.get(row.id) ?? 0}
            onFieldContextMenu={onFieldContextMenu}
          />
        ))}
      </ul>
    </li>
  )
}
