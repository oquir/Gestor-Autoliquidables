import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
// Importación directa por ruta (NO ../src/lib/index para evitar el ciclo con el store)
import { computeNonFilers, nonFilerId } from '../src/lib/nonFilers'
import type {
  Declaration,
  FiscalYearCalendar,
  FormDueDates,
  Frequency,
  Municipality,
  MunicipalityConfig,
  NonFilersResult,
  Registration,
  RegisteredCapacity,
  RitChange,
  Tax,
} from '../src/types'

/** La fecha fija del reloj: hoy en todas las pruebas */
const TODAY = '2026-11-16'

type Source = Parameters<typeof computeNonFilers>[0]

/** Vencimientos bimestrales de la ReteICA 2026, el sexto vence en 2027 */
const BIMESTRES_2026 = [
  '2026-03-10',
  '2026-05-10',
  '2026-07-10',
  '2026-09-10',
  '2026-11-10',
  '2027-01-10',
]

/** Las dos calidades que obligan a declarar: contribuyente y agente retenedor */
const BOTH_CAPACITIES: RegisteredCapacity[] = [
  { capacity: 'taxpayer', from: '2020-01-01' },
  { capacity: 'withholding_agent', from: '2020-01-01' },
]

/** Municipio con RIT e ICA en producción, salvo que se diga lo contrario */
const municipality = (over: Partial<Municipality> = {}): Municipality =>
  ({
    id: 'vil',
    rit: true,
    taxes: { ica: true, reteica: false, selfWithholding: false },
    inProductionSince: { ica: '2026-02-01' },
    ...over,
  }) as Municipality

/** Configuración del municipio con sus calendarios; el resto toma valores por defecto */
const config = (
  municipalityId: string,
  byFiscalYear: FiscalYearCalendar[],
  over: Partial<MunicipalityConfig> = {},
): MunicipalityConfig =>
  ({
    municipalityId,
    zeroDeclaration: true,
    disabledForms: {},
    taxCalendar: { byFiscalYear },
    ...over,
  }) as MunicipalityConfig

/** Inscripción en el RIT, con la calidad que obliga al ICA */
const reg = (over: Partial<Registration> = {}): Registration =>
  ({
    id: 'r1',
    municipalityId: 'vil',
    name: 'ACME SAS',
    document: '900123456',
    status: 'active',
    simpleRegime: false,
    capacities: [{ capacity: 'taxpayer', from: '2020-01-01' }],
    ritChanges: [],
    ...over,
  }) as Registration

/** Inscrito que es agente retenedor desde 2020 */
const agentReg = (over: Partial<Registration> = {}): Registration =>
  reg({ capacities: [{ capacity: 'withholding_agent', from: '2020-01-01' }], ...over })

/** Declaración presentada que cubre un periodo */
const declaration = (over: Partial<Declaration> = {}): Declaration =>
  ({
    id: 'd1',
    municipalityId: 'vil',
    registrationId: 'r1',
    tax: 'ica',
    fiscalYear: 2025,
    frequency: 'annual',
    period: 1,
    filingDate: '2026-03-10',
    ...over,
  }) as Declaration

/** Trámite de cancelación aprobado */
const cancellation = (date: string, cessation?: string): RitChange => ({
  id: 'c1',
  kind: 'cancellation',
  date,
  description: 'Cancelación de la inscripción',
  status: 'approved',
  supports: [],
  cancellation: cessation ? { cessationDate: cessation, reason: 'Cesó' } : undefined,
})

/** Formulario con una fecha única por periodo */
const form = (frequency: Frequency, dates: string[]): FormDueDates => ({
  frequency,
  byDigit: false,
  periods: dates.map((date, i) => ({ period: i + 1, dates: [date] })),
})

/** Formulario con una fecha por dígito del documento */
const formByDigit = (frequency: Frequency, dates: string[]): FormDueDates => ({
  frequency,
  byDigit: true,
  periods: [{ period: 1, dates }],
})

/** Formulario sin fechas: ese periodo no vence y no genera omisos */
const blank = (frequency: Frequency): FormDueDates => ({
  frequency,
  byDigit: false,
  periods: [{ period: 1, dates: [''] }],
})

/** Calendario del año gravable, solo se llenan los formularios que el caso necesita */
const calendar = (
  fiscalYear: number,
  forms: Partial<Record<Tax, FormDueDates>> = {},
): FiscalYearCalendar => ({
  fiscalYear,
  ica: forms.ica ?? blank('annual'),
  reteica: forms.reteica ?? blank('bimonthly'),
  selfWithholding: forms.selfWithholding ?? blank('bimonthly'),
})

/** Corre el cruce con los datos del caso, municipio elegido y fecha por defecto. */
const run = (
  source: Partial<Source> = {},
  municipalityId: string | null = null,
  today = TODAY,
): NonFilersResult =>
  computeNonFilers(
    { municipalities: [], settingsList: [], registrations: [], declarations: [], ...source },
    municipalityId,
    today,
  )

describe('omisos', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(`${TODAY}T12:00:00Z`))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('el reloj fijo controla el día en UTC', () => {
    expect(new Date().toISOString().slice(0, 10)).toBe(TODAY)
  })

  // Nadie es omiso antes de que el municipio empiece a recibir declaraciones en el aplicativo.
  describe('ningún omiso antes de la salida a producción', () => {
    /** ICA anual 2025 con vencimiento el 31 de marzo de 2026 y un inscrito que no declaro */
    const icaSource = (fromProduction: string): Partial<Source> => ({
      municipalities: [municipality({ inProductionSince: { ica: fromProduction } })],
      settingsList: [config('vil', [calendar(2025, { ica: form('annual', ['2026-03-31']) })])],
      registrations: [reg()],
    })

    it('un vencimiento anterior a la salida a producción nunca es omiso', () => {
      expect(run(icaSource('2026-04-01')).nonFilers).toEqual([])
    })

    it('el mismo día de la salida a producción sí cuenta', () => {
      const r = run(icaSource('2026-03-31'))
      expect(r.nonFilers).toHaveLength(1)
      expect(r.nonFilers[0].dueDateItem).toBe('2026-03-31')
    })

    it('un vencimiento posterior a la salida a producción sí se marca', () => {
      const r = run(icaSource('2026-03-30'))
      expect(nonFilerId(r.nonFilers[0])).toBe('r1-ica-2025-1')
    })

    it('solo los periodos cuyo vencimiento ya pasó la salida se marcan', () => {
      const r = run({
        municipalities: [
          municipality({
            taxes: { ica: false, reteica: true, selfWithholding: false },
            inProductionSince: { reteica: '2026-07-01' },
          }),
        ],
        settingsList: [
          config('vil', [calendar(2026, { reteica: form('bimonthly', BIMESTRES_2026) })]),
        ],
        registrations: [agentReg()],
      })
      // Los dos primeros vencieron antes de salir a producción y el sexto todavía no vence
      expect(r.nonFilers.map((o) => o.period)).toEqual([3, 4, 5])
      expect(r.nonFilers.map((o) => o.dueDateItem)).toEqual([
        '2026-07-10',
        '2026-09-10',
        '2026-11-10',
      ])
    })

    it('un impuesto activo sin fecha de salida a producción no se revisa', () => {
      const r = run({
        ...icaSource('2026-03-31'),
        municipalities: [municipality({ inProductionSince: {} })],
      })
      expect(r.nonFilers).toEqual([])
      expect(r.withoutCalendar).toEqual([])
    })

    it('un impuesto desactivado por 1cero1 no se revisa aunque tenga fecha', () => {
      const r = run({
        ...icaSource('2026-03-31'),
        municipalities: [
          municipality({
            taxes: { ica: false, reteica: false, selfWithholding: false },
            inProductionSince: { ica: '2026-01-01' },
          }),
        ],
      })
      expect(r.nonFilers).toEqual([])
    })
  })

  // Los omisos salen del RIT, sin RIT en el aplicativo no hay de dónde sacarlos
  describe('ningún omiso en un municipio sin RIT', () => {
    const source: Partial<Source> = {
      municipalities: [municipality()],
      settingsList: [config('vil', [calendar(2025, { ica: form('annual', ['2026-03-31']) })])],
      registrations: [reg()],
    }

    it('un municipio sin RIT no tiene omisos, ni siquiera de años sin calendario', () => {
      const r = run({ ...source, municipalities: [municipality({ rit: false })] })
      expect(r.nonFilers).toEqual([])
      expect(r.withoutZeros).toBe(0)
      expect(r.withoutCalendar).toEqual([])
    })

    it('con RIT, el mismo contribuyente sí es omiso', () => {
      const r = run(source)
      expect(r.nonFilers).toHaveLength(1)
      expect(r.nonFilers[0].registration.id).toBe('r1')
    })

    it('un municipio sin configuración cargada no se revisa', () => {
      const r = run({ ...source, settingsList: [] })
      expect(r).toEqual({ nonFilers: [], withoutZeros: 0, withoutCalendar: [] })
    })

    it('con municipio elegido, solo se revisa ese', () => {
      const both: Partial<Source> = {
        municipalities: [municipality(), municipality({ id: 'ric', name: 'Ricaurte' })],
        settingsList: [
          config('vil', [calendar(2025, { ica: form('annual', ['2026-03-31']) })]),
          config('ric', [calendar(2025, { ica: form('annual', ['2026-03-31']) })]),
        ],
        registrations: [reg(), reg({ id: 'r2', municipalityId: 'ric', name: 'Beta Ltda' })],
      }
      expect(run(both, 'ric').nonFilers.map((o) => o.registration.id)).toEqual(['r2'])
      expect(run(both, null).nonFilers.map((o) => o.registration.id)).toEqual(['r1', 'r2'])
    })
  })

  // Solo quien tenía la calidad que obliga desde antes del cierre del periodo debe declarar
  describe('quién está obligado a declarar', () => {
    /** ICA anual 2025: el periodo cierra el 31 de diciembre de 2025 */
    const icaWith = (registrations: Registration[]): Partial<Source> => ({
      municipalities: [municipality()],
      settingsList: [config('vil', [calendar(2025, { ica: form('annual', ['2026-03-31']) })])],
      registrations,
    })

    it('la calidad debe regir desde antes de que termine el periodo', () => {
      // La adquirió el 1 de enero de 2026, después de cerrar el periodo no debe nada
      const late = reg({ capacities: [{ capacity: 'taxpayer', from: '2026-01-01' }] })
      expect(run(icaWith([late])).nonFilers).toEqual([])
      // El mismo día del cierre ya cuenta
      const onTime = reg({ capacities: [{ capacity: 'taxpayer', from: '2025-12-31' }] })
      expect(run(icaWith([onTime])).nonFilers).toHaveLength(1)
    })

    it('sin la calidad que obliga, o con otra, no se marca', () => {
      expect(run(icaWith([reg({ capacities: [] })])).nonFilers).toEqual([])
      const other = reg({ capacities: [{ capacity: 'self_withholder', from: '2020-01-01' }] })
      expect(run(icaWith([other])).nonFilers).toEqual([])
    })

    it('las inscripciones en revisión o rechazadas no generan omisos', () => {
      const r = run(
        icaWith([reg({ status: 'under_review' }), reg({ id: 'r2', status: 'rejected' })]),
      )
      expect(r.nonFilers).toEqual([])
    })

    it('el SIMPLE no declara ICA ni AutoReteICA, pero sí ReteICA', () => {
      const r = run({
        municipalities: [
          municipality({
            taxes: { ica: true, reteica: true, selfWithholding: false },
            inProductionSince: { ica: '2026-02-01', reteica: '2025-01-01' },
          }),
        ],
        settingsList: [
          config('vil', [
            calendar(2025, {
              ica: form('annual', ['2026-03-31']),
              reteica: form('bimonthly', [
                '2025-03-10',
                '2025-05-10',
                '2025-07-10',
                '2025-09-10',
                '2025-11-10',
                '2026-01-10',
              ]),
            }),
          ]),
        ],
        registrations: [reg({ simpleRegime: true, capacities: BOTH_CAPACITIES })],
      })
      expect(r.nonFilers).toHaveLength(6)
      expect(r.nonFilers.every((o) => o.tax === 'reteica')).toBe(true)
    })

    it('una cancelación anterior al periodo deja de ser omiso', () => {
      const cancelled = reg({
        status: 'cancelled',
        ritChanges: [cancellation('2024-12-31', '2024-12-31')],
      })
      expect(run(icaWith([cancelled])).nonFilers).toEqual([])
    })

    it('una cancelación durante el periodo sigue siendo omiso', () => {
      const cancelled = reg({
        status: 'cancelled',
        ritChanges: [cancellation('2025-06-01', '2025-06-01')],
      })
      expect(run(icaWith([cancelled])).nonFilers).toHaveLength(1)
    })

    it('si la cancelación no trae fecha de cese, se toma la del trámite', () => {
      const cancelled = reg({ status: 'cancelled', ritChanges: [cancellation('2024-12-31')] })
      expect(run(icaWith([cancelled])).nonFilers).toEqual([])
    })
  })

  // Lo que cubre fechas del periodo no es omiso, aunque la declaración traiga otra periodicidad
  describe('lo que ya presentó no es omiso', () => {
    /** ICA 2025 con vencimiento el 31 de marzo de 2026 y las declaraciones que se presentaron */
    const base = (declarations: Declaration[]): Partial<Source> => ({
      municipalities: [municipality()],
      settingsList: [config('vil', [calendar(2025, { ica: form('annual', ['2026-03-31']) })])],
      registrations: [reg()],
      declarations,
    })

    it('quien declaró el periodo no es omiso', () => {
      expect(run(base([declaration()])).nonFilers).toEqual([])
    })

    it('una declaración de otro año gravable no cubre este periodo', () => {
      expect(run(base([declaration({ fiscalYear: 2024 })])).nonFilers).toHaveLength(1)
    })

    it('la rechazada en la aprobación previa se tiene por no presentada', () => {
      const rejected = declaration({
        approval: { status: 'rejected', ground: 'signatures', date: '2026-03-11', by: 'Ana' },
      })
      expect(run(base([rejected])).nonFilers).toHaveLength(1)
    })

    it('la aprobada y la ineficaz cuentan como presentadas', () => {
      const approved = declaration({
        approval: { status: 'approved', date: '2026-03-11', by: 'Ana' },
      })
      expect(run(base([approved])).nonFilers).toEqual([])
      expect(run(base([declaration()])).nonFilers).toEqual([])
    })

    it('una declaración sin inscrito asociado no cubre nada', () => {
      expect(run(base([declaration({ registrationId: undefined })])).nonFilers).toHaveLength(1)
    })

    it('una declaración de otra periodicidad cubre el periodo por fechas', () => {
      const r = run({
        municipalities: [
          municipality({
            taxes: { ica: false, reteica: true, selfWithholding: false },
            inProductionSince: { reteica: '2026-01-01' },
          }),
        ],
        settingsList: [
          config('vil', [calendar(2026, { reteica: form('bimonthly', BIMESTRES_2026) })]),
        ],
        registrations: [agentReg()],
        // El municipio pasó la ReteICA a bimestral: lo presentado en el mes 6 sigue contando
        declarations: [
          declaration({ tax: 'reteica', fiscalYear: 2026, frequency: 'monthly', period: 6 }),
        ],
      })
      // El bimestre 3 (mayo – junio) queda cubierto, los demás siguen vencidos
      expect(r.nonFilers.map((o) => o.period)).toEqual([1, 2, 4, 5])
    })
  })

  // El vencimiento tiene que haber pasado hoy y el formulario no estar desactivado
  describe('vencimientos futuros y formularios desactivados', () => {
    const icaSource = (
      dueDate: string,
      over: Partial<MunicipalityConfig> = {},
    ): Partial<Source> => ({
      municipalities: [municipality()],
      settingsList: [config('vil', [calendar(2025, { ica: form('annual', [dueDate]) })], over)],
      registrations: [reg()],
    })

    it('lo que vence hoy todavía no es omiso', () => {
      expect(run(icaSource('2026-11-16')).nonFilers).toEqual([])
    })

    it('lo que venció ayer sí es omiso', () => {
      expect(run(icaSource('2026-11-15')).nonFilers).toHaveLength(1)
    })

    it('desde la fecha en que el municipio desactivó el formulario no se marca', () => {
      const paused = {
        disabledForms: { ica: { reason: 'Migración', date: '2026-03-31', by: 'Ana' } },
      }
      expect(run(icaSource('2026-03-31', paused)).nonFilers).toEqual([])
    })

    it('antes de la desactivación el vencimiento sí se marca', () => {
      const paused = {
        disabledForms: { ica: { reason: 'Migración', date: '2026-04-01', by: 'Ana' } },
      }
      expect(run(icaSource('2026-03-31', paused)).nonFilers).toHaveLength(1)
    })
  })

  // Sin declaración en ceros, el agente pudo no haber retenido nada, no se marca
  describe('ReteICA sin declaración en ceros', () => {
    /** Municipio con ReteICA y un agente que no declaró ningún bimestre */
    const agentSource = (zeroDeclaration: boolean): Partial<Source> => ({
      municipalities: [
        municipality({
          taxes: { ica: false, reteica: true, selfWithholding: false },
          inProductionSince: { reteica: '2026-01-01' },
        }),
      ],
      settingsList: [
        config('vil', [calendar(2026, { reteica: form('bimonthly', BIMESTRES_2026) })], {
          zeroDeclaration,
        }),
      ],
      registrations: [agentReg()],
    })

    it('sin declaración en ceros, el agente no es omiso pero se cuenta', () => {
      const r = run(agentSource(false))
      expect(r.nonFilers).toEqual([])
      // Una vez por agente, aunque deba cinco bimestres
      expect(r.withoutZeros).toBe(1)
    })

    it('con declaración en ceros, el agente sí es omiso', () => {
      const r = run(agentSource(true))
      expect(r.nonFilers).toHaveLength(5)
      expect(r.withoutZeros).toBe(0)
    })

    it('cuenta un omiso por agente, no por periodo', () => {
      const r = run({
        ...agentSource(false),
        registrations: [
          agentReg(),
          agentReg({ id: 'r2', name: 'Beta Ltda', document: '900123459' }),
        ],
      })
      expect(r.withoutZeros).toBe(2)
    })
  })

  // Lo que no se pudo revisar (años sin calendario) y cómo se identifican y ordenan los omisos
  describe('años sin calendario, orden e identidad', () => {
    it('pide el calendario del año anterior al de la primera salida hasta el año en curso', () => {
      const r = run({
        municipalities: [municipality()],
        settingsList: [config('vil', [calendar(2025, { ica: form('annual', ['2026-03-31']) })])],
        registrations: [reg()],
      })
      expect(r.withoutCalendar).toEqual([{ municipalityId: 'vil', fiscalYear: 2026 }])
    })

    it('sin calendario cargado se piden todos los años y no hay omisos', () => {
      const r = run({
        municipalities: [municipality()],
        settingsList: [config('vil', [])],
        registrations: [reg()],
      })
      expect(r.nonFilers).toEqual([])
      expect(r.withoutCalendar).toEqual([
        { municipalityId: 'vil', fiscalYear: 2025 },
        { municipalityId: 'vil', fiscalYear: 2026 },
      ])
    })

    it('ordena por vencimiento, que depende del último dígito del documento', () => {
      const dates = Array<string>(10).fill('')
      dates[0] = '2026-04-10'
      dates[9] = '2026-03-15'
      const r = run({
        municipalities: [municipality()],
        settingsList: [config('vil', [calendar(2025, { ica: formByDigit('annual', dates) })])],
        registrations: [
          reg({ id: 'r1', name: 'ACME SAS', document: '900123450' }),
          reg({ id: 'r2', name: 'Beta Ltda', document: '900123459' }),
        ],
      })
      expect(r.nonFilers.map((o) => nonFilerId(o))).toEqual(['r2-ica-2025-1', 'r1-ica-2025-1'])
    })

    it('a igual vencimiento, ordena por nombre', () => {
      const r = run({
        municipalities: [municipality()],
        settingsList: [config('vil', [calendar(2025, { ica: form('annual', ['2026-03-31']) })])],
        registrations: [reg({ id: 'r2', name: 'Beta Ltda' }), reg({ id: 'r1', name: 'ACME SAS' })],
      })
      expect(r.nonFilers.map((o) => o.registration.name)).toEqual(['ACME SAS', 'Beta Ltda'])
    })

    it('sin datos no hay omisos', () => {
      expect(run()).toEqual({ nonFilers: [], withoutZeros: 0, withoutCalendar: [] })
    })
  })
})
