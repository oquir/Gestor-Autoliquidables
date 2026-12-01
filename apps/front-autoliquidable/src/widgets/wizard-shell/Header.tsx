import { useThemeContext } from '@shared/providers/theme';

const Header = ({ className, identity }: { className?: string; identity: string }) => {
    const { colors } = useThemeContext();

    return (
        <header className={className} style={{ color: colors.base }}>
            {identity}
        </header>
    );
};

export default Header;
