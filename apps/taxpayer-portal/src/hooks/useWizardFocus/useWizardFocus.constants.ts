// Lo que puede llevar el foco cuando un paso no deja avanzar: un control con error o un error sin
// control propio (los checks de un grupo repetible).
export const ERROR_TARGET_SELECTOR: string = '[aria-invalid="true"], [data-schema-error]'
// Un grupo de opciones no recibe foco: lo recibe su primera opcion habilitada.
export const OPTION_GROUP_SELECTOR: string = '[role="group"], [role="radiogroup"]'
export const FIRST_OPTION_SELECTOR: string = 'input:not(:disabled), button:not(:disabled)'
export const STEP_TITLE_SELECTOR: string = '[data-step-title]'
