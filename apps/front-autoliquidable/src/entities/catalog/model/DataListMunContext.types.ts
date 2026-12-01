import type { ReactNode } from 'react';
import type { Activity } from '../../activity/model/Activity';
import type { CityDto } from '../../location/model/CityDto';
import type { DepartmentDto } from '../../location/model/DepartamentDto';
import type { DocumentDto } from '../../document-type/model/DocumentDto';

export type SelectOption = { value: number; label: string };

export type DataListContextValue<Dep = DepartmentDto, Cit = CityDto> = {
    // estados
    status: 'idle' | 'loading' | 'success' | 'error';
    loading: boolean;
    error: string | null;

    // datos crudos
    departments: Dep[];
    cities: Cit[];

    // helpers
    refetch: () => Promise<void> | void;
    getCitiesByDeptId: (deptId: number) => Cit[];
    departmentOptions: SelectOption[];
    cityOptionsByDept: (deptId: number) => SelectOption[];
};

export type DataListProviderProps = {
    children: ReactNode;
    /** opcional: hidratar desde SSR/cache local */
    initialDepartments?: DepartmentDto[];
    initialCities?: CityDto[];
};

export type DataListsMunProviderProps = {
    children: ReactNode;
    auto?: boolean;
    initialCode?: string;
    initialDepartments?: DepartmentDto[] | undefined;
    initialCities?: CityDto[] | undefined;
    initialDocuments?: DocumentDto[] | undefined;
    initialActivities?: Activity[] | undefined;
    initialCodigoMunicipio?: string | undefined;
};

export type DataListsContextValue = {
    // estados
    status: 'idle' | 'loading' | 'success' | 'error';
    loading: boolean;
    error: string | null;

    // datos “único” y planos
    data: {
        departments: DepartmentDto[];
        cities: CityDto[];
        documents: DocumentDto[];
        activities: Activity[];
        codigoMunicipio: string;
    };
    departments: DepartmentDto[];
    cities: CityDto[];
    documents: DocumentDto[];
    activities: Activity[];
    codigoMunicipio: string;

    // selects / helpers
    departmentOptions: SelectOption[];
    cityOptionsByDept: (deptId: number) => SelectOption[];
    documentOptions: SelectOption[];
    activityOptions: SelectOption[];
    getCitiesByDeptId: (deptId: number) => CityDto[];

    // acciones
    setCodigoMunicipio: (code: string) => void;
    run: (code?: string) => Promise<{
        departments: DepartmentDto[];
        cities: CityDto[];
        documents: DocumentDto[];
        activities: Activity[];
    } | null>;
    refetch: () => Promise<{
        departments: DepartmentDto[];
        cities: CityDto[];
        documents: DocumentDto[];
        activities: Activity[];
    } | null>;
    refetchActivitiesByCodigo: (code: string) => Promise<Activity[]>;
};
