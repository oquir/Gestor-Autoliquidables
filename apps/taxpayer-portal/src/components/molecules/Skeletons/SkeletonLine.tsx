import { Skeleton } from '../../atoms'
import type { ThemePalette } from '../../../types'

export const SkeletonLine = ({
  className = '',
  colors,
  isAnimated = true,
}: {
  className?: string
  colors: ThemePalette
  isAnimated?: boolean
}) => (
  <Skeleton
    className={['h-4 w-full', className].join(' ')}
    isAnimated={isAnimated}
    colors={colors}
  />
)

export default SkeletonLine
