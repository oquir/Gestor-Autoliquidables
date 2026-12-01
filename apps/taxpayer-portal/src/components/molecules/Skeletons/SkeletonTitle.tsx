import { Skeleton } from '../../atoms'
import type { ThemePalette } from '../../../types'

export const SkeletonTile = ({
  className = '',
  colors,
  isAnimated = true,
}: {
  className?: string
  colors: ThemePalette
  isAnimated?: boolean
}) => <Skeleton className={className} isAnimated={isAnimated} colors={colors} />

export default SkeletonTile
