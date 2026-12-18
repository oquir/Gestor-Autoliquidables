import type { BanksSlice } from './banksSlice'
import type {
  ApiBinding,
  CanvasField,
  FieldCondition,
  FieldDataSource,
  FieldFileConfig,
  FieldRule,
  FieldStyles,
  FieldTooltip,
  FieldValidationOverride,
  FieldValidations,
} from './field'
import type { AffixSide } from './fieldAffix'
import type { PhoneKind } from './fieldContact'
import type { DateFormatId } from './fieldDate'
import type { FieldTypeDef } from './fieldTypes'
import type { FormStep, IntroModalState, RepeatableGroup, RowStyles } from './formStructure'
import type {
  CanvasTarget,
  DragPlacement,
  FieldPlacement,
  RowDragState,
  RowDropTarget,
} from './placement'
import type { RichTextContent } from './richText'
import type { FormType, SetupConfig } from './setup'
import type { CanvasTool, CanvasViewMode, RightSidebarTab, SidebarTab } from './ui'

export interface OptionsSetup {
  title?: string
  optionCount: number
}

// Los tres bancos del simulador entran por BanksSlice, no listados aca: ver types/banksSlice.
export interface FormState extends BanksSlice {
  formSteps: FormStep[]
  introModal: IntroModalState
  // Preludio compartido por todos los scripts. Sin {{campo}}: fuera de un ambito (y en un grupo
  // repetible) no tiene respuesta unica.
  formScript: string
  activeCanvas: CanvasTarget
  // Dentro del paso activo; cambiar de paso la vacia. El campo unico sale de getSelectedFieldId.
  selectedFieldIds: string[]
  canvasTool: CanvasTool
  setupConfig: SetupConfig
  isSidebarOpen: boolean
  isRightSidebarOpen: boolean
  isSimulatorOpen: boolean
  isSkipRequiredInSimulator: boolean
  isFreeNavigationInSimulator: boolean
  // AAAA/MM/DD, el formato del contexto. null: el simulador usa la fecha real.
  simulatedToday: string | null
  isPdfDesignerOpen: boolean
  canvasZoom: number
  canvasViewMode: CanvasViewMode
  sidebarTab: SidebarTab
  rightSidebarTab: RightSidebarTab
  isDarkMode: boolean
  // Ver usePerformanceClass.
  isLowPerformance: boolean
  lastSavedAt: string | null
  // Una subida a la API en curso: bloquea otra. Vive aca porque el panel y el chip se turnan.
  isUploadingForm: boolean
  dragPlacement: DragPlacement | null
  rowDropTarget: RowDropTarget | null
  rowDrag: RowDragState | null
  draggingFieldId: string | null
  hoveredTransferTarget: CanvasTarget | null
  transferNotice: string | null
  setDragPlacement: (placement: DragPlacement | null) => void
  setRowDropTarget: (target: RowDropTarget | null) => void
  setRowDrag: (drag: RowDragState | null) => void
  setDraggingFieldId: (fieldId: string | null) => void
  setHoveredTransferTarget: (target: CanvasTarget | null) => void
  dismissTransferNotice: () => void
  setSidebarOpen: (open: boolean) => void
  setRightSidebarOpen: (open: boolean) => void
  setCanvasViewMode: (mode: CanvasViewMode) => void
  setSimulatorOpen: (open: boolean) => void
  setSkipRequiredInSimulator: (skip: boolean) => void
  setFreeNavigationInSimulator: (free: boolean) => void
  setSimulatedToday: (today: string | null) => void
  setPdfDesignerOpen: (open: boolean) => void
  setCanvasZoom: (zoom: number) => void
  setCanvasTool: (tool: CanvasTool) => void
  setSidebarTab: (tab: SidebarTab) => void
  setRightSidebarTab: (tab: RightSidebarTab) => void
  toggleDarkMode: () => void
  toggleLowPerformance: () => void
  markSaved: () => void
  setUploadingForm: (uploading: boolean) => void
  selectFieldAndEdit: (fieldId: string, tab: SidebarTab) => void
  completeSetup: (config: {
    formType: FormType
    hasIntroModal: boolean
    introModalSteps: number
  }) => void
  setActiveCanvas: (target: CanvasTarget) => void
  updateFormStepTitle: (stepId: string, title: string) => void
  updateFormStepSubtitle: (stepId: string, subtitle: string) => void
  setFormStepHidden: (stepId: string, hidden: boolean) => void
  addFormStep: () => void
  removeFormStep: (stepId: string) => void
  updateIntroModalStepTitle: (stepId: string, title: string) => void
  updateIntroModalStepSubtitle: (stepId: string, subtitle: string) => void
  addIntroModalStep: () => void
  removeIntroModalStep: (stepId: string) => void
  addRowToActiveCanvas: () => void
  removeRow: (rowId: string) => void
  moveRow: (rowId: string, target: RowDropTarget) => void
  moveFieldsToStep: (fieldIds: string[], target: CanvasTarget) => void
  moveRowToStep: (rowId: string, target: CanvasTarget) => void
  addGroupToActiveStep: () => void
  addRowToGroup: (groupId: string) => void
  updateGroup: (groupId: string, updates: Partial<Omit<RepeatableGroup, 'id'>>) => void
  removeGroup: (groupId: string) => void
  updateRowColumns: (rowId: string, columns: number) => void
  updateRowStyles: (rowId: string, updates: Partial<RowStyles>) => void
  addFieldToRow: (rowId: string, fieldType: FieldTypeDef, requested?: FieldPlacement) => void
  appendFieldToActiveCanvas: (fieldType: FieldTypeDef) => void
  removeFields: (fieldIds: string[]) => void
  moveField: (fieldId: string, targetRowId: string, requested?: FieldPlacement) => void
  selectField: (fieldId: string | null) => void
  toggleFieldSelection: (fieldId: string) => void
  setFieldSelection: (fieldIds: string[]) => void
  // Sobre useFormStore.temporal (zundo). Ver lib/history.
  undo: () => void
  redo: () => void
  updateField: (
    fieldId: string,
    updates: Partial<
      Pick<CanvasField, 'label' | 'colSpan' | 'title' | 'alwaysDisabled' | 'forceDisabled'>
    >,
  ) => void
  setFieldName: (fieldId: string, name: string) => void
  setFieldLabelFor: (labelId: string, targetFieldId: string | null) => void
  setFieldContent: (fieldId: string, content: RichTextContent) => void
  setFieldEnableWhen: (fieldId: string, condition: FieldCondition | null) => void
  setFieldVisibleWhen: (fieldId: string, condition: FieldCondition | null) => void
  updateFieldApiBinding: (
    fieldId: string,
    binding: ApiBinding | null,
    optionsSetup?: OptionsSetup,
  ) => void
  updateFieldDataSource: (fieldId: string, dataSource: FieldDataSource | null) => void
  updateFieldValidations: (fieldId: string, updates: Partial<FieldValidations>) => void
  addFieldValidationOverride: (fieldId: string) => void
  updateFieldValidationOverride: (
    fieldId: string,
    overrideId: string,
    updates: Partial<FieldValidationOverride>,
  ) => void
  removeFieldValidationOverride: (fieldId: string, overrideId: string) => void
  updateFieldStyles: (fieldId: string, updates: Partial<FieldStyles>) => void
  setFieldScript: (fieldId: string, script: string) => void
  setFormScript: (script: string) => void
  addFieldRule: (fieldId: string) => void
  updateFieldRule: (
    fieldId: string,
    ruleId: string,
    updates: Partial<Omit<FieldRule, 'id'>>,
  ) => void
  removeFieldRule: (fieldId: string, ruleId: string) => void
  reorderFieldRule: (fieldId: string, ruleId: string, offset: number) => void
  updateFieldFileConfig: (fieldId: string, updates: Partial<FieldFileConfig>) => void
  setFieldRounding: (fieldId: string, rounding: boolean) => void
  setFieldFormatted: (fieldId: string, formatted: boolean) => void
  setFieldAllowsNegative: (fieldId: string, allows: boolean) => void
  setFieldDecimals: (fieldId: string, decimals: number | null) => void
  setFieldAffix: (fieldId: string, side: AffixSide, text: string) => void
  setFieldPhoneKind: (fieldId: string, kind: PhoneKind) => void
  setFieldPlaceholder: (fieldId: string, text: string) => void
  // Una sugerencia por linea.
  setFieldSuggestions: (fieldId: string, text: string) => void
  setFieldInlineOptions: (fieldId: string, inline: boolean) => void
  setFieldDateRange: (fieldId: string, range: boolean) => void
  setFieldIncludesTime: (fieldId: string, withTime: boolean) => void
  // null vuelve al input del navegador.
  setFieldDateFormat: (fieldId: string, format: DateFormatId | null) => void
  updateFieldTooltip: (fieldId: string, updates: Partial<FieldTooltip> | null) => void
  addFieldOption: (fieldId: string) => void
  removeFieldOption: (fieldId: string, optionId: string) => void
  updateFieldOptionLabel: (fieldId: string, optionId: string, label: string) => void
  restoreDraft: (draft: {
    formSteps: FormStep[]
    introModal: IntroModalState
    formScript: string
    setupConfig: SetupConfig
  }) => void
}
