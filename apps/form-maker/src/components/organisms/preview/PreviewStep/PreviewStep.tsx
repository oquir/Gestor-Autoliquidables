import { PreviewGroupBand } from '../PreviewGroupBand'
import { PreviewRowsGrid } from '../PreviewRowsGrid'
import type { PreviewStepProps } from './PreviewStep.types'
import { hasRequiredField, toPreviewBlocks } from './PreviewStep.utils'

export function PreviewStep({ step, preview, titleId, inspect = false }: PreviewStepProps) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        {/* Recibe el foco al cambiar de paso (PreviewForm): tabIndex -1 lo deja fuera del Tab. */}
        <h2
          id={titleId}
          tabIndex={-1}
          data-step-title
          className="text-base font-semibold text-fg-strong focus:outline-none"
        >
          {step.title}
        </h2>
        {step.subtitle && <p className="text-xs text-fg-muted">{step.subtitle}</p>}
        {hasRequiredField(step, preview.snapshot) && (
          <p className="mt-1 text-[11px] text-fg-subtle">
            Los campos marcados con <span className="text-danger">*</span> son obligatorios.
          </p>
        )}
      </div>

      {toPreviewBlocks(step.rows).map((block) =>
        block.kind === 'group' ? (
          <PreviewGroupBand
            key={block.groupId}
            groupId={block.groupId}
            rows={block.rows}
            preview={preview}
            inspect={inspect}
          />
        ) : (
          <PreviewRowsGrid
            key={block.rows[0].rowId}
            rows={block.rows}
            scope={preview.snapshot.root}
            preview={preview}
            inspect={inspect}
          />
        ),
      )}
    </div>
  )
}
