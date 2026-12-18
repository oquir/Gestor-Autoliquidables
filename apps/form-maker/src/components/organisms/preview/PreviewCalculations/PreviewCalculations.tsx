import { useMemo } from 'react'
import type { RuntimeIssue, RuntimeModel, RuntimeSnapshot } from '../../../../types'
import {
  BADGE_CLASSES,
  BADGE_LABELS,
  ROW_BORDER_CLASSES,
  VALUE_CLASSES,
} from './PreviewCalculations.constants'
import type { CalculatedRow, PreviewCalculationsProps } from './PreviewCalculations.types'
import { buildRows } from './PreviewCalculations.utils'

export function PreviewCalculations({ preview }: PreviewCalculationsProps) {
  const model: RuntimeModel = preview.model
  const snapshot: RuntimeSnapshot = preview.snapshot
  const issues: RuntimeIssue[] = preview.issues
  const errors: Record<string, string> = preview.errors

  const rows: CalculatedRow[] = useMemo(
    () => buildRows(model, snapshot, issues, errors),
    [model, snapshot, issues, errors],
  )

  if (rows.length === 0) {
    return <p className="text-xs text-fg-subtle">Sin campos calculados.</p>
  }

  return (
    <ul className="flex h-full list-none flex-col gap-1.5 overflow-auto">
      {rows.map((row) => (
        <li key={row.key} className={`rounded-md border p-2 ${ROW_BORDER_CLASSES[row.status]}`}>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-medium text-fg-soft">{row.name}</span>
            {row.status !== 'ok' && (
              <span className={`text-[10px] font-medium ${BADGE_CLASSES[row.status]}`}>
                {BADGE_LABELS[row.status]}
              </span>
            )}
          </div>

          <p className="text-[11px] text-fg-subtle">{row.label}</p>

          <div className="mt-1 flex flex-wrap items-center gap-1">
            <span className="text-[10px] text-fg-subtle">lee</span>
            {row.reads.length === 0 ? (
              <span className="text-[10px] text-fg-subtle">nada</span>
            ) : (
              row.reads.map((ref) => (
                <span
                  key={ref}
                  className="rounded bg-slate-100 px-1 text-[10px] text-fg-soft dark:bg-neutral-800"
                >
                  {`{{${ref}}}`}
                </span>
              ))
            )}
          </div>

          <p className="mt-1 text-[11px]">
            <span className="text-fg-subtle">valor </span>
            <span className={VALUE_CLASSES[row.status]}>{row.valueText}</span>
          </p>

          {row.detail !== undefined && <p className="mt-1 text-[11px] text-danger">{row.detail}</p>}
        </li>
      ))}
    </ul>
  )
}
