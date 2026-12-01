import useChangeForm from './useChangeForm';
import TabContext from './TabContext';

const TabProvider = ({ children }: { children: React.ReactNode }) => {
    const { onChangeForm, typeForm } = useChangeForm();
    return <TabContext.Provider value={{ onChangeForm, typeForm }}>{children}</TabContext.Provider>;
};

export default TabProvider;
