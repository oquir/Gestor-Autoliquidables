import type { Activity } from '@entities/activity';
import type { DocumentDto } from '@entities/document-type';
import type { CityDto, DepartmentDto } from '@entities/location';

// Los datos crudos que ya cachea DataListsMunProvider; el resolutor solo los recibe, no los pide.
export interface CatalogosDisponibles {
    departments: DepartmentDto[];
    cities: CityDto[];
    documents: DocumentDto[];
    activities: Activity[];
}
