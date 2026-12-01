import type { CityDto } from '../../location/model/CityDto';
import type { DepartmentDto } from '../../location/model/DepartamentDto';
import type { DocumentDto } from '../../document-type/model/DocumentDto';
import type { Activity } from '../../activity/model/Activity';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export type SelectOption = { value: number; label: string };

export type Options = {
    auto?: boolean;
    initialCode?: string;
};

export type DataListsMun = {
    departments: DepartmentDto[];
    cities: CityDto[];
    documents: DocumentDto[];
    activities: Activity[];
    codigoMunicipio: string;
};
