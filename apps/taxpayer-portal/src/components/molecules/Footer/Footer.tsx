import { memo } from 'react'
import { RemoveIcon, RowIcon } from '../../icons'
import { Button } from '../../atoms'
import { useThemeContext } from '../../../providers/theme'
import type { FooterProps } from './Footer.types'

// Con memo: el paso y los botones no cambian al escribir (useIcaDeclaracion los mantiene estables).
const Footer = ({ step, isLastStep, back, next }: FooterProps) => {
  const { colors } = useThemeContext()

  const customStyle = {
    '--btn-bg': colors.base,
    '--btn-bg-hover': colors.dark,
  } as React.CSSProperties

  return (
    <footer className="flex items-center justify-center gap-4" style={customStyle}>
      <Button
        key="back"
        type="button"
        label="Atrás"
        onClick={back}
        disabled={step === 0}
        className="bg-secondary text-gray-45 min-w-10 cursor-pointer gap-2 text-sm hover:bg-gray-200"
      >
        <RemoveIcon className="text-gray-45 h-4 w-4" />
      </Button>

      {!isLastStep ? (
        <Button
          key="continue"
          type="button"
          label="Continuar"
          onClick={next}
          className="min-w-10 cursor-pointer gap-2 bg-[var(--btn-bg)] text-sm text-white hover:bg-[var(--btn-bg-hover)]"
        >
          <RowIcon className="h-4 w-4 text-white" />
        </Button>
      ) : (
        <Button
          key="submit"
          type="submit"
          label="Enviar Solicitud"
          className="min-w-10 cursor-pointer gap-2 bg-[var(--btn-bg)] text-sm text-white hover:bg-[var(--btn-bg-hover)]"
        >
          <RowIcon className="h-4 w-4 text-white" />
        </Button>
      )}
    </footer>
  )
}

export default memo(Footer)
