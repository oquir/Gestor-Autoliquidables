import { memo } from 'react'
import { useThemeContext } from '../../../providers/theme'

// Con memo: no recibe props, solo se redibuja si cambia el color del municipio.
const Banner = () => {
  const { colors } = useThemeContext()

  return (
    <div className="relative w-full max-w-[900px]">
      <div className="relative z-10 h-25 w-full overflow-hidden rounded-2xl">
        <img
          src="/Banner.png"
          alt="Banner"
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
        />
      </div>
      <span
        className="absolute -bottom-1.5 left-1/2 h-3 w-3/4 -translate-x-1/2 rounded-full shadow-sm"
        style={{ backgroundColor: colors.base }}
      />
    </div>
  )
}

export default memo(Banner)
