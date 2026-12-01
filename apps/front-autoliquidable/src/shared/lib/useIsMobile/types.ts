export type UseIsMobileOptions = {
    /** Breakpoint en píxeles para considerar el dispositivo como móvil (default: 768) */
    breakpoint?: number;
    /** Si es true, solo usa el breakpoint de ancho sin validar touch/UA (default: false) */
    layoutOnly?: boolean;
};

export interface NavigatorWithUserAgentData extends Navigator {
    userAgentData?: {
        mobile: boolean;
        platform?: string;
    };
}
