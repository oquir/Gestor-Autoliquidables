import { useMemo } from 'react';
import useDataListMun from './useDataListMun';
import DataListsContext from './DataListMunContext';
import type { DataListsMunProviderProps } from './DataListMunContext.types';

const DataListsMunProvider = ({
    children,
    auto = true,
    initialCode,
    initialDepartments,
    initialCities,
    initialDocuments,
    initialActivities,
    initialCodigoMunicipio,
}: DataListsMunProviderProps) => {
    const h = useDataListMun({ auto, initialCode });

    const eff = useMemo(
        () => ({
            departments: initialDepartments ?? h.departments,
            cities: initialCities ?? h.cities,
            documents: initialDocuments ?? h.documents,
            activities: initialActivities ?? h.activities,
            codigoMunicipio: initialCodigoMunicipio ?? h.codigoMunicipio,
        }),
        [
            initialDepartments,
            initialCities,
            initialDocuments,
            initialActivities,
            initialCodigoMunicipio,
            h.departments,
            h.cities,
            h.documents,
            h.activities,
            h.codigoMunicipio,
        ]
    );

    const value = useMemo(
        () => ({
            ...h,
            ...eff,
            data: eff,
        }),
        [h, eff]
    );

    return <DataListsContext.Provider value={value}>{children}</DataListsContext.Provider>;
};

export default DataListsMunProvider;
