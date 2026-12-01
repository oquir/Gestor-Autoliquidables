// API publica del motor (portado de Form-Orchestrator/src/lib/*, React-free); los tipos se importan de @shared/types, no de aca.

export { hasFills, fillsColumn, resolveFills } from './catalogFill/catalogFill';
export {
    datePattern,
    datePlaceholder,
    displayDateText,
    formatIsoValue,
    maskDateText,
    parseDateText,
} from './dateFormat/dateFormat';
export { affixOf, supportsAffixes } from './fieldAffix/fieldAffix';
export { isValidConceptId } from './fieldConcept/fieldConcept';
export {
    dateFormatOf,
    dateInputMax,
    formatDateForPayload,
    includesTime,
    isDateFieldType,
    isDateRangeField,
    readDateRange,
    toDateRangeValue,
} from './fieldDate/fieldDate';
export { isInputField, isPresentationalField } from './fieldKind/fieldKind';
export { placeholderOf, supportsPlaceholder } from './fieldPlaceholder/fieldPlaceholder';
export { unsupportedRequires } from './formRequires/formRequires';
export {
    applyDecimals,
    applyRounding,
    roundToDecimals,
    roundToMultiple,
} from './fieldRounding/fieldRounding';
export { ROUNDING_MULTIPLE } from './fieldRounding/fieldRounding.constants';
export { allowsNegative, clampNegative } from './fieldSign/fieldSign';
export { effectiveMaxLength, maxLengthOf, supportsMaxLength } from './fieldLength/fieldLength';
export {
    isMultiValueField,
    isOptionBasedField,
    showsOptionsInline,
    supportsInlineOptions,
} from './fieldOptions/fieldOptions';
export {
    buildRuntimeModel,
    createInitialState,
    resolveRuntime,
} from './formRuntime/formRuntime';
export {
    allSteps,
    dedupeIssues,
    emptyItem,
    groupColumns,
    stepErrorKeys,
    stepFields,
    visibleSteps,
} from './formRuntime/formRuntime.utils';
export {
    buscarFechaLimite,
    diasEntre,
    enTexto,
    generarFechasPorDefecto,
    mesesOFraccion,
} from './maxDates/maxDates';
export {
    capIntegerDigits,
    formatForDisplay,
    formatNumber,
    parseFormattedNumber,
    sanitizeNumericInput,
    supportsFormatting,
    toEditableText,
} from './numberFormat/numberFormat';
export {
    DECIMAL_SEPARATOR,
    GROUP_SEPARATOR,
    MAX_DISPLAY_DECIMALS,
} from './numberFormat/numberFormat.constants';
export { isEmptyRichText, safeHref } from './richText/richText';
export { evaluateCondition, evaluateConditions } from './runtimeCondition/runtimeCondition';
export { isDerivedField } from './runtimeDerived/runtimeDerived.utils';
export {
    buildPayload,
    conceptFieldCount,
    mappedFieldCount,
} from './runtimePayload/runtimePayload';
export { hasReservedPathKey } from './runtimePayload/runtimePayload.utils';
export { validateRuntime } from './runtimeValidation/runtimeValidation';
export {
    checkKey,
    coerceValue,
    effectiveSchemaSource,
    fieldKey,
    isRequiredBySchema,
} from './runtimeValidation/runtimeValidation.utils';
export { EMPTY_CONTEXT } from './scriptRuntime/scriptRuntime.utils';
export { anioDeTexto, buscarValores } from './valoresAnuales/valoresAnuales';
export { firstZodMessage, hydrateFieldSchemas, hydrateZodSchema } from './zodHydrate/zodHydrate';
export * from './constants';
