import { memo } from 'react'
import type { TitleStepProps } from './TitleStep.types'

// Con memo: el titulo del paso no cambia al escribir.
const TitleStep = ({ current, labels, colors }: TitleStepProps) => {
  return (
    <article
      className="relative grid w-full grid-cols-[40px_1fr_40px] items-center justify-start gap-6 rounded-md px-4 py-2 sm:grid-cols-[25px_auto] sm:justify-center sm:gap-10 sm:px-0"
      style={{ backgroundColor: colors.base }}
    >
      <span className="fontInter text-primary flex min-h-10 min-w-10 items-center justify-center justify-self-end rounded-full bg-white p-0 text-lg font-semibold sm:min-h-fit sm:min-w-fit sm:bg-transparent sm:p-0 sm:text-white">
        {current + 1}.
      </span>
      {/* Recibe el foco al cambiar de paso (hooks/useWizardFocus): tabIndex -1 lo deja fuera del Tab. */}
      <h2
        tabIndex={-1}
        data-step-title
        className="justify-self-center text-center text-lg font-normal text-white focus:outline-none sm:mr-12 sm:text-xl"
      >
        {labels[current].primary} {labels[current].secondary}
      </h2>
    </article>
  )
}

export default memo(TitleStep)
