import { Button } from '@shared/ui/base';
import { TypeForm } from './TypeForm';
import useNavBar from './useNavBar';
import { useThemeContext } from '@shared/providers/theme';

const Nav = ({ className }: { className?: string }) => {
    const { colors } = useThemeContext();
    const { toLabelFrom, requestChange, typeForm } = useNavBar();

    return (
        <nav
            className={className}
            role="tablist"
            aria-label="Tipo de Solicitud"
            style={
                {
                    '--bg-base': colors.base,
                    '--bg-dark': colors.dark,
                } as React.CSSProperties
            }
        >
            {TypeForm.map((item) => {
                const isActive = typeForm === item.value;

                return (
                    <Button
                        key={item.value}
                        type="button"
                        label={toLabelFrom(item.value)}
                        onClick={() => requestChange(item.value)}
                        aria-selected={isActive}
                        aria-controls={`panel-${item.value}`}
                        className={[
                            'xs:w-23 xs2:w-28 xs:text-[12px] xs2:text-[13px] w-20 cursor-pointer flex-row-reverse justify-center gap-0 text-[10px] sm:w-fit sm:gap-2 sm:text-sm',
                            isActive
                                ? 'bg-[var(--bg-base)] text-white hover:bg-[var(--bg-dark)]'
                                : 'bg-secondary text-gray-500 hover:bg-gray-200',
                        ].join(' ')}
                    >
                        <item.icon
                            className={
                                isActive
                                    ? 'h-0 w-0 stroke-white sm:h-5 sm:w-5'
                                    : 'h-0 w-0 stroke-gray-500 sm:h-5 sm:w-5'
                            }
                        />
                    </Button>
                );
            })}
        </nav>
    );
};

export default Nav;
