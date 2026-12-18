import { useMemo, useRef, useState } from 'react'
import { Check, ChevronDown } from 'reicon-react'
import { useClickOutside, useLayoutMode } from '../../../../hooks'
import { conceptFieldCount, mappedFieldCount } from '../../../../lib/runtimePayload/runtimePayload'
import type { RuntimeIssue } from '../../../../types/formRuntime'
import { JsonCode } from '../../../molecules/JsonCode/JsonCode'
import { MenuSurface } from '../../../molecules/MenuSurface/MenuSurface'
import {
  DIAGNOSTIC_TABS,
  DIVIDER_CLASSES,
  MAIN_TABS,
  MAIN_TABS_CLASSES,
  MAIN_TAB_ACTIVE_CLASSES,
  MAIN_TAB_BASE_CLASSES,
  MAIN_TAB_INACTIVE_CLASSES,
  MENU_CLASSES,
  MENU_ITEM_ACTIVE_CLASSES,
  MENU_ITEM_BASE_CLASSES,
  MENU_ITEM_INACTIVE_CLASSES,
  MORE_BUTTON_ACTIVE_CLASSES,
  MORE_BUTTON_BASE_CLASSES,
  MORE_BUTTON_INACTIVE_CLASSES,
  type ResultTab,
} from './PreviewResults.constants'
import type { PreviewResultsProps } from './PreviewResults.types'
import { PreviewCalculations } from '../PreviewCalculations'

export function PreviewResults({ preview }: PreviewResultsProps) {
  const [tab, setTab] = useState<ResultTab>('payload')
  const [isMoreOpen, setMoreOpen] = useState<boolean>(false)
  const moreRef = useRef<HTMLDivElement | null>(null)
  const isPhone: boolean = useLayoutMode() === 'phone'
  const isDiagnosticActive: boolean = tab === 'errors' || tab === 'calculations'
  useClickOutside(moreRef, () => setMoreOpen(false), isMoreOpen && !isPhone)
  const errorEntries: [string, string][] = Object.entries(preview.errors)
  const issues: RuntimeIssue[] = preview.issues
  const conceptCount: number = conceptFieldCount(preview.model)

  const payloadJson: string = useMemo(
    () => JSON.stringify(preview.payload, null, 2),
    [preview.payload],
  )

  const valuesJson: string = useMemo(
    () => JSON.stringify({ campos: preview.state.values, grupos: preview.state.groups }, null, 2),
    [preview.state],
  )

  const selectTab = (next: ResultTab): void => {
    setTab(next)
    setMoreOpen(false)
  }

  const mainTabClass = (active: boolean): string =>
    `${MAIN_TAB_BASE_CLASSES} ${active ? MAIN_TAB_ACTIVE_CLASSES : MAIN_TAB_INACTIVE_CLASSES}`

  const moreClass: string = `${MORE_BUTTON_BASE_CLASSES} ${
    isDiagnosticActive ? MORE_BUTTON_ACTIVE_CLASSES : MORE_BUTTON_INACTIVE_CLASSES
  }`

  const menuItemClass = (active: boolean): string =>
    `${MENU_ITEM_BASE_CLASSES} ${active ? MENU_ITEM_ACTIVE_CLASSES : MENU_ITEM_INACTIVE_CLASSES}`

  return (
    <aside className="flex h-full min-h-0 flex-col gap-6 rounded-lg border border-border bg-surface p-3">
      <div className="flex shrink-0 items-center gap-2">
        <div className={MAIN_TABS_CLASSES}>
          {MAIN_TABS.map((item) => (
            <button
              key={item.tab}
              type="button"
              onClick={() => setTab(item.tab)}
              aria-current={tab === item.tab ? 'true' : undefined}
              className={mainTabClass(tab === item.tab)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <span aria-hidden className={DIVIDER_CLASSES} />

        <div ref={moreRef} className="relative">
          <button
            type="button"
            onClick={() => setMoreOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={isMoreOpen}
            className={moreClass}
          >
            + Más
            <ChevronDown size={14} aria-hidden />
          </button>

          {isMoreOpen && (
            <MenuSurface
              title="Diagnóstico"
              onClose={() => setMoreOpen(false)}
              popoverClassName={MENU_CLASSES}
              sheetContentClassName="flex flex-col gap-1"
            >
              {DIAGNOSTIC_TABS.map((item) => (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => selectTab(item.tab)}
                  className={menuItemClass(tab === item.tab)}
                >
                  <span className="flex-1">{item.label}</span>
                  {tab === item.tab && <Check size={14} weight="Filled" aria-hidden />}
                </button>
              ))}
            </MenuSurface>
          )}
        </div>

        <span className="ml-auto text-[11px] text-fg-subtle">
          {mappedFieldCount(preview.model)} mapeados
          {conceptCount > 0 && ` · ${conceptCount} conceptos`}
        </span>
      </div>

      {issues.length > 0 && (
        <ul className="flex shrink-0 list-none flex-col gap-1 rounded-md border border-warning-border bg-warning-surface p-2">
          {issues.map((issue) => (
            <li
              key={`${issue.kind}|${issue.field ?? ''}|${issue.message}`}
              className="text-[11px] text-warning"
            >
              {issue.field ? `${issue.field}: ` : ''}
              {issue.message}
            </li>
          ))}
        </ul>
      )}

      <div className="min-h-64 flex-1 overflow-hidden lg:min-h-0">
        {tab === 'payload' && <JsonCode json={payloadJson} className="h-full" />}
        {tab === 'values' && <JsonCode json={valuesJson} className="h-full" />}
        {tab === 'errors' &&
          (errorEntries.length === 0 ? (
            <p className="text-xs text-fg-subtle">Sin errores de validación.</p>
          ) : (
            <ul className="flex h-full list-none flex-col gap-1.5 overflow-auto">
              {errorEntries.map(([key, message]) => (
                <li key={key} className="text-[11px]">
                  <span className="font-medium text-fg-soft">{key}</span>
                  <span className="text-danger"> — {message}</span>
                </li>
              ))}
            </ul>
          ))}
        {tab === 'calculations' && <PreviewCalculations preview={preview} />}
      </div>
    </aside>
  )
}
