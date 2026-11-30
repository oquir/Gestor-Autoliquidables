// Antes de Zod no se le supone forma (el almacenamiento del navegador se edita desde las devtools).
export type LooseDraft = Record<string, unknown>

export type DraftMigration = (draft: LooseDraft) => LooseDraft

export type FieldMigration = (field: LooseDraft) => LooseDraft
