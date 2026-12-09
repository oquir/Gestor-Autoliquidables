import { useEffect } from 'react'
import { useId } from 'react'
import type { CSSProperties } from 'react'
import { useSchemaFormContext } from '../../../../providers/schemaForm'
import { useThemeContext } from '../../../../providers/theme'
import type { ExportedStep, SchemaFormApi } from '../../../../types'
import SchemaStep from '../SchemaStep'
import type { SchemaIntroModalProps } from './SchemaIntroModal.types'

// Los pasos de setupConfig.introModal, respondidos ANTES del formulario; el motor los trata como campos mas, aca solo se agrega la carcasa que no se puede cerrar ni saltar.
// La api llega por contexto, como en SchemaForm.
const SchemaIntroModal = ({ stepIndex, onNext, onBack }: SchemaIntroModalProps) => {
  const api: SchemaFormApi = useSchemaFormContext()
  const { colors } = useThemeContext()
  const titleId: string = useId()
  const pasos: ExportedStep[] = api.model.introSteps
  const paso: ExportedStep | undefined = pasos[stepIndex]

  // Mientras se ve el modal la pagina de atras queda fija. IcaWizard lo monta solo con introOpen,
  // asi que montar y desmontar es abrir y cerrar; al cerrar se devuelve lo que habia. Si la pagina
  // tenia barra de scroll, su ancho pasa a padding para que nada salte hacia la derecha; sin barra
  // no se reserva nada (scrollbar-gutter: stable la reservaba siempre, tambien sin scroll).
  useEffect(() => {
    const html: HTMLElement = document.documentElement
    const previousOverflow: string = html.style.overflow
    const previousPadding: string = html.style.paddingRight
    const scrollbarWidth: number = window.innerWidth - html.clientWidth

    html.style.overflow = 'hidden'
    if (scrollbarWidth > 0) html.style.paddingRight = `${scrollbarWidth}px`

    return () => {
      html.style.overflow = previousOverflow
      html.style.paddingRight = previousPadding
    }
  }, [])

  if (!paso) return null

  const esUltimo: boolean = stepIndex === pasos.length - 1

  const paleta = {
    '--intro-base': colors.base,
    '--intro-dark': colors.dark,
  } as CSSProperties

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="absolute inset-0 bg-black/60" aria-hidden="true" />

      <article
        style={paleta}
        className="relative z-10 flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
      >
        <header className="shrink-0 px-6 pt-6">
          <p className="text-xs font-medium text-slate-500">
            Paso {stepIndex + 1} de {pasos.length}
          </p>
          {/* Recibe el foco al abrir el modal y al cambiar de paso; tabIndex -1 lo deja fuera del Tab. */}
          <h2
            id={titleId}
            tabIndex={-1}
            data-step-title
            className="text-lg font-semibold text-slate-800 focus:outline-none"
          >
            {paso.title}
          </h2>
          {paso.subtitle && <p className="mt-1 text-sm text-slate-600">{paso.subtitle}</p>}
        </header>

        <div className="min-h-0 flex-1 overflow-auto px-6 py-5">
          <SchemaStep step={paso} api={api} />
        </div>

        <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-gray-55 px-6 py-4">
          {stepIndex > 0 && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-xl bg-secondary px-4 py-2 text-sm font-medium text-gray-45 transition-colors hover:cursor-pointer hover:bg-gray-200"
            >
              Atrás
            </button>
          )}
          <button
            type="button"
            onClick={onNext}
            className="rounded-xl bg-(--intro-base) px-6 py-2 text-sm font-medium text-white transition-colors hover:cursor-pointer hover:bg-(--intro-dark)"
          >
            {esUltimo ? 'Comenzar declaración' : 'Siguiente'}
          </button>
        </footer>
      </article>
    </div>
  )
}

export default SchemaIntroModal
