import type { MunicipioPuente } from '@autoliquidables/puente-local'

// Respaldo cuando el dashboard no está corriendo: los tres municipios de su demo
// (apps/tax-filing-manager/src/data/catalogs.ts), con el mismo código DANE y color.
export const MUNICIPIOS_SEMILLA: MunicipioPuente[] = [
  { daneCode: '25875', name: 'Villeta', department: 'Cundinamarca', color: '#1d4ed8' },
  { daneCode: '25612', name: 'Ricaurte', department: 'Cundinamarca', color: '#0f766e' },
  { daneCode: '41298', name: 'Garzón', department: 'Huila', color: '#b45309' },
]
