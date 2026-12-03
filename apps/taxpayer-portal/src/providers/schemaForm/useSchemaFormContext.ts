import { useContext } from 'react'
import type { SchemaFormApi } from '../../types'
import SchemaFormContext from './SchemaFormContext'

const useSchemaFormContext = (): SchemaFormApi => {
  const api: SchemaFormApi | null = useContext(SchemaFormContext)

  if (!api) {
    throw new Error('El formulario no puede dibujarse sin su api: falta el SchemaFormContext')
  }

  return api
}

export default useSchemaFormContext
