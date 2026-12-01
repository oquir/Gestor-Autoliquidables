import { useEffect, useMemo, useState, useCallback } from 'react';
import type { UseIsMobileOptions, NavigatorWithUserAgentData } from './types';

function getIsMobile(breakpoint: number, layoutOnly: boolean = false): boolean {
    if (typeof window === 'undefined') return false;

    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const isNarrow = mq.matches;
    if (layoutOnly) return isNarrow;

    const coarseMq = window.matchMedia('(pointer: coarse)');
    const isCoarse = coarseMq.matches;

    const hoverMq = window.matchMedia('(hover: none)');
    const hasNoHover = hoverMq.matches;

    const ua = navigator.userAgent.toLowerCase();
    const uaMobile =
        /android|webos|iphone|ipod|blackberry|iemobile|opera mini|mobile|windows phone/i.test(ua);

    const nav = navigator as NavigatorWithUserAgentData;
    const uaDataMobile = nav.userAgentData?.mobile ?? false;

    const isTablet = /ipad|tablet|playbook|silk/i.test(ua) && !uaMobile;

    const isMobileByBehavior = isCoarse && isNarrow && hasNoHover;
    const isMobileByUA = uaMobile || uaDataMobile;
    const isTabletInNarrowMode = isTablet && isNarrow;

    return isMobileByBehavior || isMobileByUA || isTabletInNarrowMode;
}

function useIsMobile(options: UseIsMobileOptions = {}): boolean {
    const { breakpoint = 768, layoutOnly = false } = options;

    const [isMobile, setIsMobile] = useState<boolean>(() => getIsMobile(breakpoint, layoutOnly));

    const mediaQueries = useMemo(() => {
        if (typeof window === 'undefined') return null;
        return {
            width: window.matchMedia(`(max-width: ${breakpoint}px)`),
            pointer: window.matchMedia('(pointer: coarse)'),
            hover: window.matchMedia('(hover: none)'),
        };
    }, [breakpoint]);

    const updateIsMobile = useCallback(() => {
        const newValue = getIsMobile(breakpoint, layoutOnly);
        setIsMobile((prev) => (prev !== newValue ? newValue : prev));
    }, [breakpoint, layoutOnly]);

    useEffect(() => {
        if (typeof window === 'undefined' || !mediaQueries) return;

        const { width, pointer, hover } = mediaQueries;

        const handleChange = () => requestAnimationFrame(updateIsMobile);

        const listeners: Array<{ mq: MediaQueryList; handler: () => void }> = [];
        [width, pointer, hover].forEach((mq) => {
            const handler = () => handleChange();
            if ('addEventListener' in mq) {
                mq.addEventListener('change', handler);
                listeners.push({ mq, handler });
            } else if ('addListener' in mq) {
                (mq as unknown as { addListener: (h: () => void) => void }).addListener(handler);
                listeners.push({ mq, handler });
            }
        });

        window.addEventListener('orientationchange', handleChange);
        window.addEventListener('resize', handleChange);
        updateIsMobile();

        return () => {
            listeners.forEach(({ mq, handler }) => {
                if ('removeEventListener' in mq) mq.removeEventListener('change', handler);
                else if ('removeListener' in mq)
                    (mq as unknown as { removeListener: (h: () => void) => void }).removeListener(
                        handler
                    );
            });
            window.removeEventListener('orientationchange', handleChange);
            window.removeEventListener('resize', handleChange);
        };
    }, [mediaQueries, updateIsMobile]);

    return isMobile;
}

function useIsNarrowScreen(breakpoint: number = 768): boolean {
    return useIsMobile({ breakpoint, layoutOnly: true });
}

export { useIsMobile, useIsNarrowScreen };
