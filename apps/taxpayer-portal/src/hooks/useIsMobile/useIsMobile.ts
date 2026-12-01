import { useCallback, useSyncExternalStore } from 'react'
import type { UseIsMobileOptions, NavigatorWithUserAgentData } from './useIsMobile.types'

function getIsMobile(breakpoint: number, layoutOnly: boolean = false): boolean {
  if (typeof window === 'undefined') return false

  const mq = window.matchMedia(`(max-width: ${breakpoint}px)`)
  const isNarrow = mq.matches
  if (layoutOnly) return isNarrow

  const coarseMq = window.matchMedia('(pointer: coarse)')
  const isCoarse = coarseMq.matches

  const hoverMq = window.matchMedia('(hover: none)')
  const hasNoHover = hoverMq.matches

  const ua = navigator.userAgent.toLowerCase()
  const uaMobile =
    /android|webos|iphone|ipod|blackberry|iemobile|opera mini|mobile|windows phone/i.test(ua)

  const nav = navigator as NavigatorWithUserAgentData
  const uaDataMobile = nav.userAgentData?.mobile ?? false

  const isTablet = /ipad|tablet|playbook|silk/i.test(ua) && !uaMobile

  const isMobileByBehavior = isCoarse && isNarrow && hasNoHover
  const isMobileByUA = uaMobile || uaDataMobile
  const isTabletInNarrowMode = isTablet && isNarrow

  return isMobileByBehavior || isMobileByUA || isTabletInNarrowMode
}

function useIsMobile(options: UseIsMobileOptions = {}): boolean {
  const { breakpoint = 768, layoutOnly = false } = options

  // El navegador es la fuente de verdad: useSyncExternalStore lee el valor al renderizar y avisa
  // cuando una media query, la orientacion o el tamano de la ventana lo cambian.
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mediaQueries: MediaQueryList[] = [
        window.matchMedia(`(max-width: ${breakpoint}px)`),
        window.matchMedia('(pointer: coarse)'),
        window.matchMedia('(hover: none)'),
      ]

      // Se espera un cuadro: al girar el telefono el layout todavia no se asento en el evento.
      let frame: number | null = null
      const handleChange = () => {
        if (frame !== null) cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => {
          frame = null
          onChange()
        })
      }

      mediaQueries.forEach((mq) => {
        if ('addEventListener' in mq) mq.addEventListener('change', handleChange)
        else if ('addListener' in mq)
          (mq as unknown as { addListener: (h: () => void) => void }).addListener(handleChange)
      })
      window.addEventListener('orientationchange', handleChange)
      window.addEventListener('resize', handleChange)

      return () => {
        if (frame !== null) cancelAnimationFrame(frame)
        mediaQueries.forEach((mq) => {
          if ('removeEventListener' in mq) mq.removeEventListener('change', handleChange)
          else if ('removeListener' in mq)
            (mq as unknown as { removeListener: (h: () => void) => void }).removeListener(
              handleChange,
            )
        })
        window.removeEventListener('orientationchange', handleChange)
        window.removeEventListener('resize', handleChange)
      }
    },
    [breakpoint],
  )

  const getSnapshot = useCallback(
    () => getIsMobile(breakpoint, layoutOnly),
    [breakpoint, layoutOnly],
  )

  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

function useIsNarrowScreen(breakpoint: number = 768): boolean {
  return useIsMobile({ breakpoint, layoutOnly: true })
}

export { useIsMobile, useIsNarrowScreen }
