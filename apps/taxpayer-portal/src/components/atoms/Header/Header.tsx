import { memo } from 'react'
import { useThemeContext } from '../../../providers/theme'
import type { HeaderProps } from './Header.types'

// Con memo: el nombre del tramite no cambia al escribir.
const Header = ({ className, identity }: HeaderProps) => {
  const { colors } = useThemeContext()

  return (
    <header className={className} style={{ color: colors.base }}>
      {identity}
    </header>
  )
}

export default memo(Header)
