import type { CityDto } from '../../types'
import type { DepartmentDto } from '../../types'
import type { DocumentDto } from '../../types'
import type { Activity } from '../../types'

export type Status = 'idle' | 'loading' | 'success' | 'error'

export type SelectOption = { value: number; label: string }

export type Options = {
  auto?: boolean
  initialCode?: string
}

export type DataListsMun = {
  departments: DepartmentDto[]
  cities: CityDto[]
  documents: DocumentDto[]
  activities: Activity[]
  codigoMunicipio: string
}
