import { useId, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Eye,
  EyeClosed,
  Compass,
  ListCheck,
  Moon,
  Sun,
  Xmark,
} from 'reicon-react'
import { useBackClose, useLayoutMode } from '../../../hooks'
import { useFormPreview } from '../../../hooks/useFormPreview'
import { enTexto, fechaDesdeInput, fechaParaInput } from '../../../lib'
import { useFormStore } from '../../../store'
import type { FormPreviewApi } from '../../../types'
import { PreviewForm } from '../preview/PreviewForm'
import { PreviewResults } from '../preview/PreviewResults'
import {
  DATE_BUTTON_ACTIVE_CLASSES,
  EXIT_BUTTON_CLASSES,
  ICON_BUTTON_ACTIVE_CLASSES,
  ICON_BUTTON_CLASSES,
  SIMULATED_DATE_BANNER_CLASSES,
  SIMULATED_DATE_INPUT_CLASSES,
  SIMULATED_DATE_RESET_CLASSES,
  SKIP_REQUIRED_BANNER_CLASSES,
  SKIP_REQUIRED_BANNER_CLOSE_CLASSES,
  INSPECT_BUTTON_ACTIVE_CLASSES,
} from './FormSimulator.constants'
import { Tooltip } from '../../atoms'
import { BottomSheet } from '../../molecules'

export function FormSimulator() {
  const skipRequired = useFormStore((state) => state.isSkipRequiredInSimulator)
  const setSkipRequired = useFormStore((state) => state.setSkipRequiredInSimulator)
  const freeNavigation = useFormStore((state) => state.isFreeNavigationInSimulator)
  const setFreeNavigation = useFormStore((state) => state.setFreeNavigationInSimulator)
  const simulatedToday = useFormStore((state) => state.simulatedToday)
  const setSimulatedToday = useFormStore((state) => state.setSimulatedToday)
  const preview: FormPreviewApi = useFormPreview({ skipRequired, today: simulatedToday })
  const setSimulatorOpen = useFormStore((state) => state.setSimulatorOpen)
  const isDarkMode = useFormStore((state) => state.isDarkMode)
  const toggleDarkMode = useFormStore((state) => state.toggleDarkMode)
  const skipRequiredLabel: string = skipRequired
    ? 'Volver a exigir los campos obligatorios'
    : 'Ignorar los campos obligatorios'
  const freeNavigationLabel: string = freeNavigation
    ? 'Desactivar la navegación libre'
    : 'Activar la navegación libre'
  const isPhone: boolean = useLayoutMode() === 'phone'
  const [isResultsOpen, setResultsOpen] = useState<boolean>(false)
  const [isInspecting, setInspecting] = useState<boolean>(false)
  // Cerrar la franja solo la oculta: el modo sigue prendido y el boton sigue en amarillo.
  const [isBannerDismissed, setBannerDismissed] = useState<boolean>(false)
  const skipRequiredButtonRef = useRef<HTMLButtonElement>(null)
  const simulatedDateButtonRef = useRef<HTMLButtonElement>(null)
  const simulatedDateInputId: string = useId()
  const isDateSimulated: boolean = simulatedToday !== null
  const simulatedDateLabel: string = isDateSimulated
    ? 'Volver a la fecha real'
    : 'Simular la fecha de presentación'
  useBackClose(true, () => setSimulatorOpen(false))

  function toggleSkipRequired(): void {
    // Al prenderlo de nuevo la franja vuelve a salir.
    if (!skipRequired) setBannerDismissed(false)
    setSkipRequired(!skipRequired)
  }

  function toggleFreeNavigation(): void {
    setFreeNavigation(!freeNavigation)
  }

  // Arranca en hoy: el autor la mueve desde la franja.
  function toggleSimulatedDate(): void {
    setSimulatedToday(isDateSimulated ? null : enTexto(new Date()))
  }

  // Un input de fecha a medio borrar no da fecha: se ignora y queda la anterior.
  function changeSimulatedDate(event: ChangeEvent<HTMLInputElement>): void {
    const fecha: string | null = fechaDesdeInput(event.target.value)
    if (fecha !== null) setSimulatedToday(fecha)
  }

  function resetSimulatedDate(): void {
    setSimulatedToday(null)
    // La franja desaparece con su boton: el foco pasa al interruptor del calendario.
    simulatedDateButtonRef.current?.focus()
  }

  function dismissBanner(): void {
    setBannerDismissed(true)
    // El boton de cerrar desaparece: el foco pasa al interruptor en vez de perderse.
    skipRequiredButtonRef.current?.focus()
  }

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-surface-sunken text-fg">
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-border bg-surface px-4 py-3 sm:px-6">
        <div>
          <h1 className="text-base font-semibold text-fg-strong">Simulador</h1>
          <p className="text-xs text-fg-muted max-sm:hidden">
            El formulario funcionando, armado solo con el JSON exportado
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isPhone && (
            <button
              type="button"
              onClick={() => setResultsOpen(true)}
              className={EXIT_BUTTON_CLASSES}
            >
              Resultados
            </button>
          )}
          <Tooltip content={skipRequiredLabel}>
            <button
              ref={skipRequiredButtonRef}
              type="button"
              onClick={toggleSkipRequired}
              aria-label="Ignorar los campos obligatorios"
              aria-pressed={skipRequired}
              className={skipRequired ? ICON_BUTTON_ACTIVE_CLASSES : ICON_BUTTON_CLASSES}
            >
              <ListCheck size={16} />
            </button>
          </Tooltip>
          <Tooltip content={freeNavigationLabel}>
            <button
              type="button"
              onClick={toggleFreeNavigation}
              aria-label="Navegación libre entre pasos"
              aria-pressed={freeNavigation}
              className={freeNavigation ? ICON_BUTTON_ACTIVE_CLASSES : ICON_BUTTON_CLASSES}
            >
              <Compass size={16} />
            </button>
          </Tooltip>
          <Tooltip content={simulatedDateLabel}>
            <button
              ref={simulatedDateButtonRef}
              type="button"
              onClick={toggleSimulatedDate}
              aria-label="Simular la fecha de presentación"
              aria-pressed={isDateSimulated}
              className={isDateSimulated ? DATE_BUTTON_ACTIVE_CLASSES : ICON_BUTTON_CLASSES}
            >
              <Calendar size={16} />
            </button>
          </Tooltip>
          <Tooltip
            content={
              isInspecting ? 'Apagar la capa de inspección' : 'Encender la capa de inspección'
            }
          >
            <button
              type="button"
              onClick={() => setInspecting(!isInspecting)}
              aria-label="Capa de inspección"
              aria-pressed={isInspecting}
              className={isInspecting ? INSPECT_BUTTON_ACTIVE_CLASSES : ICON_BUTTON_CLASSES}
            >
              {isInspecting ? <Eye size={16} /> : <EyeClosed size={16} />}
            </button>
          </Tooltip>
          <Tooltip content={isDarkMode ? 'Activar modo claro' : 'Activar modo oscuro'}>
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={isDarkMode ? 'Activar modo claro' : 'Activar modo oscuro'}
              className={ICON_BUTTON_CLASSES}
            >
              {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </Tooltip>
          <button
            type="button"
            onClick={() => setSimulatorOpen(false)}
            className={EXIT_BUTTON_CLASSES}
          >
            <ArrowLeft size={14} />
            <span>
              Volver<span className="max-sm:hidden"> al lienzo</span>
            </span>
          </button>
        </div>
      </header>

      {simulatedToday !== null && (
        <div className={SIMULATED_DATE_BANNER_CLASSES}>
          <Calendar size={14} aria-hidden className="shrink-0" />
          <label htmlFor={simulatedDateInputId}>Fecha de presentación simulada</label>
          <input
            id={simulatedDateInputId}
            type="date"
            value={fechaParaInput(simulatedToday)}
            onChange={changeSimulatedDate}
            className={SIMULATED_DATE_INPUT_CLASSES}
          />
          <span className="min-w-0 flex-1 font-normal max-sm:hidden">
            Sanción e intereses se calculan con esta fecha.
          </span>
          <button
            type="button"
            onClick={resetSimulatedDate}
            className={SIMULATED_DATE_RESET_CLASSES}
          >
            Volver a hoy
          </button>
        </div>
      )}

      {skipRequired && !isBannerDismissed && (
        <div role="status" className={SKIP_REQUIRED_BANNER_CLASSES}>
          <AlertTriangle size={14} aria-hidden className="shrink-0" />
          <span className="min-w-0 flex-1">
            Obligatorios desactivados: los campos vacíos no bloquean el avance ni el envío.
          </span>
          <Tooltip content="Ocultar el aviso">
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Ocultar el aviso"
              className={SKIP_REQUIRED_BANNER_CLOSE_CLASSES}
            >
              <Xmark size={14} aria-hidden />
            </button>
          </Tooltip>
        </div>
      )}

      {/* Desde lg cada panel scrollea por su cuenta; abajo, la pagina entera. En el celular el
          scroll-pb deja el campo enfocado por encima del pie pegado de PreviewForm. Es <main>: el
          lector de pantalla salta directo al formulario sin recorrer la barra de arriba. */}
      <main className="min-h-0 flex-1 overflow-auto px-3 py-4 max-sm:scroll-pb-20 sm:px-6 sm:py-6 lg:overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-4 lg:h-full lg:grid-cols-[minmax(0,2fr)_minmax(0,420px)]">
          <div className="min-w-0 lg:min-h-0 lg:overflow-auto">
            <PreviewForm preview={preview} inspect={isInspecting} freeNavigation={freeNavigation} />
          </div>
          {/* En el celular los resultados van en una hoja: debajo de un formulario largo nadie los
              encuentra. */}
          {!isPhone && (
            <div className="min-w-0 lg:min-h-0">
              <PreviewResults preview={preview} />
            </div>
          )}
        </div>
      </main>

      {isPhone && isResultsOpen && (
        <BottomSheet title="Resultados" size="full" onClose={() => setResultsOpen(false)}>
          <PreviewResults preview={preview} />
        </BottomSheet>
      )}
    </div>
  )
}
