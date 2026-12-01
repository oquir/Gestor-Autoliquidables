import { SCRIPT_HELPER_NAMES } from '../constants/fieldScript';

// El vocabulario que este consumidor sabe ejecutar, contra el projectMeta.requires del JSON (lo arma
// Form-Orchestrator/src/lib/formRequires). Una palabra nueva del emisor que no este aca bloquea la
// carga: es el aviso de que hay que portar algo, no de que el JSON esta mal. Agregar una palabra
// solo despues de que el renderer o el motor la cumplan de verdad.

// Claves opcionales que, si traen algo, piden comportamiento ("field.prefix", "step.hidden").
export const SUPPORTED_KEYS: ReadonlySet<string> = new Set([
    'setupConfig.introModal',
    'formSchema.prelude',
    'step.subtitle',
    'step.hidden',
    'step.groups',
    'row.styles',
    'field.styles',
    'field.alwaysDisabled',
    'field.enableWhen',
    'field.visibleWhen',
    'field.dataSource',
    'field.labelFor',
    'field.tooltip',
    'field.rounding',
    'field.formatted',
    'field.allowsNegative',
    'field.decimals',
    'field.prefix',
    'field.suffix',
    'field.placeholder',
    'field.inlineOptions',
    'field.dateRange',
    'field.includesTime',
    'field.dateFormat',
    'field.maxLength',
    'field.validations.zodSchemaWhen',
    'field.logic.script',
    'field.logic.rules',
    'field.dataSource.dependsOn',
    'field.dataSource.fills',
    'field.tooltip.styles',
    'richText.bold',
    'richText.italic',
    'richText.underline',
    'richText.href',
    'group.checks',
]);

// Palabras con valor de una lista cerrada ("type:date", "helper:uvt"). `catalog:` no esta: los
// catalogos los conoce quien resuelve las opciones, y los pasa aparte.
export const SUPPORTED_VALUES: Record<string, ReadonlySet<string>> = {
    type: new Set([
        'text',
        'textarea',
        'number',
        'calculated',
        'tel',
        'email',
        'datalist',
        'date',
        'select',
        'search_select',
        'toggle_group',
        'radio_group',
        'checkbox',
        'checkbox_group',
        'file',
        'label',
        'rich_text',
    ]),
    binding: new Set(['mapped', 'excluded', 'concept']),
    dateFormat: new Set([
        'DD/MM/YYYY',
        'MM/DD/YYYY',
        'YYYY-MM-DD',
        'DD-MM-YYYY',
        'YYYY/MM/DD',
        'DD.MM.YYYY',
        'YYYYMMDD',
    ]),
    // Los mismos nombres que el motor inyecta: si el emisor suma un helper, falta aca hasta portarlo.
    helper: new Set(SCRIPT_HELPER_NAMES),
    operator: new Set([
        'equals',
        'notEquals',
        'greaterThan',
        'lessThan',
        'startsWith',
        'endsWith',
        'contains',
        'matches',
        'in',
        'isEmpty',
        'isNotEmpty',
        'isTruthy',
        'isFalsy',
    ]),
    effect: new Set(['script', 'constant']),
    // Las columnas de CatalogOption que dataSource.fills puede copiar.
    fillColumn: new Set(['id', 'label', 'code', 'tarifa']),
    tooltipPosition: new Set(['top', 'bottom', 'left', 'right']),
    richTextBlock: new Set(['paragraph']),
};

export const CATALOG_PREFIX = 'catalog';
