import { isPresentationalField } from '../../../../lib/fieldKind/fieldKind'
import { isRequiredBySchema } from '../../../../lib/runtimeValidation/runtimeValidation.utils'
import type { ExportedRow, ExportedStep } from '../../../../types'
import type { RuntimeScope, RuntimeSnapshot } from '../../../../types'
import type { PreviewBlock } from './PreviewStep.types'

export function toPreviewBlocks(rows: ExportedRow[]): PreviewBlock[] {
  const blocks: PreviewBlock[] = []

  for (const row of rows) {
    const last: PreviewBlock | undefined = blocks[blocks.length - 1]

    if (!row.groupId) {
      if (last?.kind === 'rows') last.rows.push(row)
      else blocks.push({ kind: 'rows', rows: [row] })
      continue
    }

    if (last?.kind === 'group' && last.groupId === row.groupId) {
      last.rows.push(row)
      continue
    }

    blocks.push({ kind: 'group', groupId: row.groupId, rows: [row] })
  }

  return blocks
}

// Si el paso pide algo obligatorio a la vista: solo entonces se explica el asterisco. Un grupo se
// mira en su primera repeticion (todas tienen los mismos campos).
export function hasRequiredField(step: ExportedStep, snapshot: RuntimeSnapshot): boolean {
  return step.rows.some((row) => {
    const scope: RuntimeScope | undefined = row.groupId
      ? snapshot.groups[row.groupId]?.[0]
      : snapshot.root
    if (!scope) return false

    return row.fields.some(
      (field) =>
        scope.visible[field.name] &&
        !scope.computed[field.name] &&
        !isPresentationalField(field.type) &&
        isRequiredBySchema(field, scope.values),
    )
  })
}
