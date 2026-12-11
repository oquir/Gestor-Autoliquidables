import type { FormType, SchemaLeaf, SchemaNode, SchemaNodeType } from '../../types'
import {
  PAYLOAD_SCHEMA,
  RESERVED_PATH_KEYS,
  RIT_PAYLOAD_SCHEMA,
} from '../../constants/payloadSchema'
import { isRitFormType } from '../formType/formType'
import { collectLeaves } from './payloadSchema.utils'

// El contrato que recibe la API segun el tipo de formulario. Sin tipo, el del ICA, como hasta ahora.
export function payloadSchemaFor(formType: FormType | null): SchemaNode {
  return isRitFormType(formType) ? RIT_PAYLOAD_SCHEMA : PAYLOAD_SCHEMA
}

export function flattenLeaves(schema: SchemaNode): SchemaLeaf[] {
  const leaves: SchemaLeaf[] = []
  collectLeaves(schema, '', leaves, undefined)

  return leaves
}

export function flattenSelectableLeaves(schema: SchemaNode, arrayPath?: string): SchemaLeaf[] {
  return flattenLeaves(schema).filter(
    (leaf) => !leaf.providedByHost && leaf.arrayPath === arrayPath,
  )
}

export function arrayPaths(schema: SchemaNode): string[] {
  const paths: string[] = []

  for (const leaf of flattenLeaves(schema)) {
    if (leaf.arrayPath !== undefined && !paths.includes(leaf.arrayPath)) paths.push(leaf.arrayPath)
  }

  return paths
}

export function resolveLeaf(schema: SchemaNode, path: string): SchemaLeaf | null {
  const leaf: SchemaLeaf | undefined = flattenLeaves(schema).find(
    (candidate) => candidate.path === path,
  )

  return leaf ?? null
}

export function resolveLeafType(schema: SchemaNode, path: string): SchemaNodeType | null {
  const leaf: SchemaLeaf | null = resolveLeaf(schema, path)
  return leaf ? leaf.type : null
}

// Por tramos y sin los indices: "x[0]" cuenta como "x".
export function hasReservedPathKey(path: string): boolean {
  return path.split(/[.[\]]/).some((segment: string) => RESERVED_PATH_KEYS.has(segment))
}
