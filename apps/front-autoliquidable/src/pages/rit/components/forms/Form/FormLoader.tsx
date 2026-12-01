import { Loader } from '@shared/ui/feedback';
import { SkeletonLayout } from '@widgets/rit-page-shell';
import { useDataListMunContext } from '@entities/catalog';
import { useThemeContext } from '@shared/providers/theme';
import { useEntityContext } from '@entities/municipality';

const FormLoader = ({ children }: { children: React.ReactNode }) => {
    const { loading } = useEntityContext();
    const { loading: dataListLoading } = useDataListMunContext();
    const { colors } = useThemeContext();

    const isLoading = loading || dataListLoading;

    if (isLoading) {
        return (
            <>
                <SkeletonLayout colors={colors} />
                <Loader colors={colors} />
            </>
        );
    }

    return <>{children}</>;
};

export default FormLoader;
