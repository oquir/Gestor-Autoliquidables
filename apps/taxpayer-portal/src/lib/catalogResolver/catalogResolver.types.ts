import type { Activity, CityDto, DepartmentDto, DocumentDto } from '../../types'

// Los datos crudos que ya cachea DataListsMunProvider; el resolutor solo los recibe, no los pide.
export interface CatalogosDisponibles {
  departments: DepartmentDto[]
  cities: CityDto[]
  documents: DocumentDto[]
  activities: Activity[]
}
