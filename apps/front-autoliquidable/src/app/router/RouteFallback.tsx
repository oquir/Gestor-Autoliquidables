import { useThemeContext } from '@shared/providers/theme';
import { Loader } from '@shared/ui/feedback';

// Lo que se ve mientras baja el chunk de una ruta lazy; ya esta dentro del ThemeProvider.
const RouteFallback = () => {
    const { colors } = useThemeContext();

    return <Loader colors={colors} />;
};

export default RouteFallback;
