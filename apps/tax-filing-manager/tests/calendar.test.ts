import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  calendarUpload,
  dateRange,
  dueDateErrors,
  dueDateFor,
  emptyPeriods,
  filedWithoutCalendar,
  municipalitiesWithoutCalendar,
  newCalendar,
  periodRange,
  withByDigit,
  withDate,
  withFrequency,
  withUploads,
} from '../src/lib/calendar'
import type {
  Declaration,
  FormDueDates,
  FiscalYearCalendar,
  Frequency,
  Municipality,
  MunicipalityConfig,
  PeriodDueDate,
} from '../src/types'

/** Formulario de prueba con la periodicidad pedida y sin fechas. */
const form = (frequency: Frequency, byDigit = false): FormDueDates => ({
  frequency,
  byDigit,
  periods: emptyPeriods(frequency, byDigit),
})

/** Un solo periodo con las fechas dadas */
const onlyPeriod = (dates: string[], period = 1): PeriodDueDate => ({ period, dates })

/** Municipio de prueba */
const municipality = (id: string, isActive = true, hasTaxes = true): Municipality =>
  ({
    id,
    isActive,
    taxes: { ica: hasTaxes, reteica: hasTaxes, selfWithholding: hasTaxes },
  }) as Municipality

/** Configuración del municipio con los calendarios que se quieran probar. */
const config = (municipalityId: string, byFiscalYear: FiscalYearCalendar[]): MunicipalityConfig =>
  ({ municipalityId, taxCalendar: { byFiscalYear } }) as MunicipalityConfig

/** Declaración de prueba: solo el año gravable y la fecha de presentación que importan aquí. */
const declaration = (fiscalYear: number, filingDate: string): Declaration =>
  ({ fiscalYear, filingDate }) as Declaration

/** Calendario de un año que el municipio ya cargó. */
const loaded = (fiscalYear: number, date: string, by = 'Ana'): FiscalYearCalendar => ({
  ...newCalendar(fiscalYear),
  uploaded: { date, by },
})

/** Pone la misma fecha en todos los periodos de un formulario. */
const fill = (f: FormDueDates, date: string): FormDueDates =>
  f.periods.reduce((acc, p) => withDate(acc, p.period, 0, date), f)

describe('calendario tributario', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-16T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('el reloj fijo controla el día en UTC', () => {
    expect(new Date().toISOString().slice(0, 10)).toBe('2026-11-16')
  })

  // El documento se guarda sin el DV: su último carácter es el dígito que escoge el vencimiento
  describe('vencimientos por último dígito, sin el DV', () => {
    const dates = [
      '2026-11-05', // 0
      '2026-11-06', // 1
      '2026-11-09', // 2
      '2026-11-10', // 3
      '2026-11-11', // 4
      '2026-11-12', // 5
      '2026-11-13', // 6
      '2026-11-16', // 7
      '2026-11-17', // 8
      '2026-11-18', // 9
    ]
    const byDigit: FormDueDates = {
      frequency: 'monthly',
      byDigit: true,
      periods: [onlyPeriod(dates)],
    }
    const single: FormDueDates = {
      frequency: 'monthly',
      byDigit: false,
      periods: [onlyPeriod(['2026-11-05'])],
    }

    it('toma el último dígito del documento, el que sigue al DV', () => {
      expect(dueDateFor(byDigit, byDigit.periods[0], '900123456')).toBe('2026-11-13')
    })

    it('el dígito 0 ocupa la posición 0', () => {
      expect(dueDateFor(byDigit, byDigit.periods[0], '800000000')).toBe('2026-11-05')
    })

    it('el dígito 9 ocupa la posición 9', () => {
      expect(dueDateFor(byDigit, byDigit.periods[0], '199999999')).toBe('2026-11-18')
    })

    it('ignora los espacios alrededor del documento', () => {
      expect(dueDateFor(byDigit, byDigit.periods[0], '  900123456  ')).toBe('2026-11-13')
    })

    it('un documento con guion deja el DV como último carácter: por eso se guarda sin él', () => {
      expect(dueDateFor(byDigit, byDigit.periods[0], '900123456-7')).toBe('2026-11-16')
    })

    it('sin dígito que leer cae en la posición 0', () => {
      expect(dueDateFor(byDigit, byDigit.periods[0], '')).toBe('2026-11-05')
    })

    it('si a ese dígito no le han puesto fecha, no hay vencimiento', () => {
      const withoutSix: FormDueDates = {
        ...byDigit,
        periods: [onlyPeriod(dates.map((d, i) => (i === 6 ? '' : d)))],
      }
      expect(dueDateFor(withoutSix, withoutSix.periods[0], '900123456')).toBeUndefined()
    })

    it('con fecha única el documento no se mira', () => {
      expect(dueDateFor(single, single.periods[0], '800000003')).toBe('2026-11-05')
    })

    it('sin fecha en el periodo tampoco hay vencimiento', () => {
      const withoutDate: FormDueDates = {
        frequency: 'monthly',
        byDigit: false,
        periods: [onlyPeriod([''])],
      }
      expect(dueDateFor(withoutDate, withoutDate.periods[0], '900123456')).toBeUndefined()
    })
  })

  // Cada periodicidad parte el año en meses distintos; el último periodo siempre cierra en diciembre.
  describe('periodos mensual, bimestral y trimestral', () => {
    it('mensual: cada periodo es un mes y el 12 cierra el año', () => {
      expect(periodRange('monthly', 2026, 1)).toEqual({ start: '2026-01-01', end: '2026-01-31' })
      expect(periodRange('monthly', 2026, 12)).toEqual({ start: '2026-12-01', end: '2026-12-31' })
    })

    it('bimestral: dos meses por periodo', () => {
      expect(periodRange('bimonthly', 2026, 1)).toEqual({ start: '2026-01-01', end: '2026-02-28' })
      expect(periodRange('bimonthly', 2026, 6)).toEqual({ start: '2026-11-01', end: '2026-12-31' })
    })

    it('trimestral: tres meses por periodo', () => {
      expect(periodRange('quarterly', 2026, 1)).toEqual({ start: '2026-01-01', end: '2026-03-31' })
      expect(periodRange('quarterly', 2026, 4)).toEqual({ start: '2026-10-01', end: '2026-12-31' })
    })

    it('anual: un solo periodo de enero a diciembre', () => {
      expect(periodRange('annual', 2026, 1)).toEqual({ start: '2026-01-01', end: '2026-12-31' })
    })

    it('un bimestre que cierra en febrero bisiesto llega al día 29', () => {
      expect(periodRange('bimonthly', 2028, 1)).toEqual({ start: '2028-01-01', end: '2028-02-29' })
    })

    it('cada periodicidad tiene su número de periodos, empezando por el 1', () => {
      expect(emptyPeriods('annual', false)).toHaveLength(1)
      expect(emptyPeriods('monthly', false)).toHaveLength(12)
      expect(emptyPeriods('bimonthly', false)).toHaveLength(6)
      expect(emptyPeriods('quarterly', false)).toHaveLength(4)
      expect(emptyPeriods('monthly', false)[0]).toEqual({ period: 1, dates: [''] })
    })

    it('por dígito, cada periodo arranca con diez fechas vacías', () => {
      expect(emptyPeriods('bimonthly', true)[0].dates).toHaveLength(10)
      expect(emptyPeriods('bimonthly', false)[0].dates).toHaveLength(1)
    })
  })

  // Los años pasados también se cargan en el calendario. Sin año de base no se inventan fechas,
  // con base, las suyas se copian corridas al año que se agrega
  describe('años pasados: calendario cargado y fechas corridas', () => {
    it('sin base, el año arranca con la forma del calendario pero sin fechas', () => {
      const cal = newCalendar(2019)
      expect(cal.fiscalYear).toBe(2019)
      expect(cal.ica).toEqual({
        frequency: 'annual',
        byDigit: false,
        periods: [{ period: 1, dates: [''] }],
      })
      expect(cal.reteica.periods).toHaveLength(6)
      expect(cal.selfWithholding.periods).toHaveLength(6)
      const allEmpty = [cal.ica, cal.reteica, cal.selfWithholding].every((f) =>
        f.periods.every((p) => p.dates.every((d) => d === '')),
      )
      expect(allEmpty).toBe(true)
    })

    it('con base, corre las fechas al año pedido, para atrás y para adelante', () => {
      const base: FiscalYearCalendar = {
        ...newCalendar(2026),
        ica: { frequency: 'annual', byDigit: false, periods: [onlyPeriod(['2026-03-31'])] },
      }
      expect(newCalendar(2024, base).fiscalYear).toBe(2024)
      expect(newCalendar(2024, base).ica.periods[0].dates).toEqual(['2024-03-31'])
      expect(newCalendar(2027, base).ica.periods[0].dates).toEqual(['2027-03-31'])
    })

    it('el 29 de febrero de la base queda en el 28 del año destino', () => {
      const base: FiscalYearCalendar = {
        ...newCalendar(2028),
        ica: { frequency: 'annual', byDigit: false, periods: [onlyPeriod(['2028-02-29'])] },
      }
      expect(newCalendar(2027, base).ica.periods[0].dates).toEqual(['2027-02-28'])
    })

    it('las fechas vacías de la base siguen vacías', () => {
      const base = newCalendar(2026)
      expect(newCalendar(2015, base).reteica.periods[0].dates).toEqual([''])
    })

    it('calendarUpload devuelve la carga solo si ese año está en el municipio', () => {
      const cfg = config('vil', [loaded(2025, '2026-01-10', 'Ana')])
      expect(calendarUpload(cfg, 2025)).toEqual({ date: '2026-01-10', by: 'Ana' })
      expect(calendarUpload(cfg, 2024)).toBeUndefined()
      expect(calendarUpload(undefined, 2025)).toBeUndefined()
    })

    it('un año agregado sin guardar todavía no está cargado', () => {
      const cfg = config('vil', [newCalendar(2024)])
      expect(calendarUpload(cfg, 2024)).toBeUndefined()
    })

    it('sin calendario del año, la declaración se presentó sin calendario', () => {
      expect(filedWithoutCalendar(declaration(2025, '2026-03-10'), undefined)).toBe(true)
    })

    it('presentada antes de que cargaran el calendario', () => {
      const cfg = config('vil', [loaded(2025, '2026-03-15')])
      expect(filedWithoutCalendar(declaration(2025, '2026-03-10'), cfg)).toBe(true)
    })

    it('el mismo día de la carga ya cuenta como presentada con calendario', () => {
      const cfg = config('vil', [loaded(2025, '2026-03-15')])
      expect(filedWithoutCalendar(declaration(2025, '2026-03-15'), cfg)).toBe(false)
    })

    it('presentada después de cargarlo', () => {
      const cfg = config('vil', [loaded(2025, '2026-03-15')])
      expect(filedWithoutCalendar(declaration(2025, '2026-03-20'), cfg)).toBe(false)
    })

    it('el calendario de otro año no ampara la declaración', () => {
      const cfg = config('vil', [loaded(2026, '2026-01-10')])
      expect(filedWithoutCalendar(declaration(2025, '2026-03-10'), cfg)).toBe(true)
    })
  })

  // Cambiar la periodicidad o separar por dígito redefine qué es cada periodo, así que las fechas se rehacen
  describe('ediciones del borrador del calendario', () => {
    it('withFrequency cambia la periodicidad y vacía las fechas', () => {
      const bimonthly = withDate(form('bimonthly'), 1, 0, '2026-02-20')
      const monthly = withFrequency(bimonthly, 'monthly')
      expect(monthly.frequency).toBe('monthly')
      expect(monthly.byDigit).toBe(false)
      expect(monthly.periods).toHaveLength(12)
      expect(monthly.periods.every((p) => p.dates.every((d) => d === ''))).toBe(true)
    })

    it('withFrequency conserva que las fechas van por dígito', () => {
      const monthly = withFrequency(withByDigit(form('bimonthly'), true), 'monthly')
      expect(monthly.byDigit).toBe(true)
      expect(monthly.periods[0].dates).toHaveLength(10)
    })

    it('al separar por dígito, los diez arrancan con la fecha única', () => {
      const single = withDate(form('monthly'), 3, 0, '2026-03-20')
      const byDigit = withByDigit(single, true)
      expect(byDigit.periods[2].dates).toEqual(Array(10).fill('2026-03-20'))
    })

    it('al unir, queda la primera fecha en el orden de los dígitos: 1 … 9, 0', () => {
      let byDigit = withByDigit(form('monthly'), true)
      byDigit = withDate(byDigit, 1, 0, '2026-01-05') // dígito 0
      byDigit = withDate(byDigit, 1, 9, '2026-01-20') // dígito 9
      byDigit = withDate(byDigit, 1, 5, '2026-01-12') // dígito 5, que va antes que el 0
      expect(withByDigit(byDigit, false).periods[0].dates).toEqual(['2026-01-12'])
    })

    it('al unir sin ninguna fecha puesta, queda una fecha vacía', () => {
      const joined = withByDigit(withByDigit(form('monthly'), true), false)
      expect(joined.periods[0].dates).toEqual([''])
    })

    it('withDate cambia solo el periodo y la posición indicados', () => {
      const edited = withDate(form('monthly'), 4, 0, '2026-04-20')
      expect(edited.periods[3].dates).toEqual(['2026-04-20'])
      expect(edited.periods[0].dates).toEqual([''])
      expect(edited.periods).toHaveLength(12)
    })

    it('withDate por dígito toca solo ese dígito', () => {
      const edited = withDate(withByDigit(form('monthly'), true), 1, 7, '2026-01-27')
      expect(edited.periods[0].dates[7]).toBe('2026-01-27')
      expect(edited.periods[0].dates[6]).toBe('')
    })

    it('un periodo que no existe no cambia nada', () => {
      const f = form('monthly')
      expect(withDate(f, 13, 0, '2026-13-01')).toEqual(f)
    })

    it('una posición fuera de la fecha única no la alarga', () => {
      const f = form('bimonthly')
      expect(withDate(f, 1, 4, '2026-01-30')).toEqual(f)
    })
  })

  // El rango va de la menor a la mayor fecha puesta; sin fechas no hay rango, y sin fechas no se declara.
  describe('rango de fechas y errores de vencimientos', () => {
    /** ICA anual por dígito, con las primeras `filled` fechas puestas. */
    const icaByDigit = (filled: number): FormDueDates => {
      let f: FormDueDates = {
        frequency: 'annual',
        byDigit: true,
        periods: emptyPeriods('annual', true),
      }
      for (let d = 0; d < filled; d++) f = withDate(f, 1, d, `2026-01-${d + 10}`)
      return f
    }

    it('con fecha única, desde y hasta son la misma', () => {
      const f = withDate(form('monthly'), 1, 0, '2026-01-20')
      expect(dateRange(f, f.periods[0])).toEqual({ from: '2026-01-20', to: '2026-01-20' })
    })

    it('sin fechas no hay rango', () => {
      const f = form('monthly')
      expect(dateRange(f, f.periods[0])).toBeUndefined()
    })

    it('por dígito, el rango va de la menor a la mayor, ignorando los dígitos vacíos', () => {
      let f = withByDigit(form('monthly'), true)
      f = withDate(f, 1, 0, '2026-01-25')
      f = withDate(f, 1, 9, '2026-01-05')
      f = withDate(f, 1, 4, '2026-01-15')
      expect(dateRange(f, f.periods[0])).toEqual({ from: '2026-01-05', to: '2026-01-25' })
    })

    it('por dígito, sin ninguna fecha puesta tampoco hay rango', () => {
      const f = withByDigit(form('monthly'), true)
      expect(dateRange(f, f.periods[0])).toBeUndefined()
    })

    it('todo puesto en los tres impuestos no deja errores', () => {
      const cal: FiscalYearCalendar = {
        ...newCalendar(2026),
        ica: fill(newCalendar(2026).ica, '2026-03-31'),
        reteica: fill(newCalendar(2026).reteica, '2026-02-20'),
        selfWithholding: fill(newCalendar(2026).selfWithholding, '2026-02-20'),
      }
      const all = { ica: true, reteica: true, selfWithholding: true }
      expect(dueDateErrors(cal, all)).toEqual({})
    })

    it('falta una fecha en un periodo: pide la de ese impuesto, con su clave', () => {
      const cal: FiscalYearCalendar = {
        ...newCalendar(2026),
        ica: fill(newCalendar(2026).ica, '2026-03-31'),
      }
      // El ICA sí está completo y la autorretención está inactiva: solo se queja de la ReteICA.
      expect(dueDateErrors(cal, { ica: true, reteica: true, selfWithholding: false })).toEqual({
        'calendario-2026-reteica-1': 'Pon la fecha.',
        'calendario-2026-reteica-2': 'Pon la fecha.',
        'calendario-2026-reteica-3': 'Pon la fecha.',
        'calendario-2026-reteica-4': 'Pon la fecha.',
        'calendario-2026-reteica-5': 'Pon la fecha.',
        'calendario-2026-reteica-6': 'Pon la fecha.',
      })
    })

    it('un impuesto inactivo no se le pide fecha', () => {
      const none = { ica: false, reteica: false, selfWithholding: false }
      expect(dueDateErrors(newCalendar(2026), none)).toEqual({})
    })

    it('por dígito, con nueve de diez fechas pide la de los diez dígitos', () => {
      const cal: FiscalYearCalendar = { ...newCalendar(2026), ica: icaByDigit(9) }
      expect(dueDateErrors(cal, { ica: true, reteica: false, selfWithholding: false })).toEqual({
        'calendario-2026-ica-1': 'Pon la fecha de los diez dígitos.',
      })
    })

    it('por dígito, con las diez fechas puestas no hay error', () => {
      const cal: FiscalYearCalendar = { ...newCalendar(2026), ica: icaByDigit(10) }
      expect(dueDateErrors(cal, { ica: true, reteica: false, selfWithholding: false })).toEqual({})
    })
  })

  // Se avisa a los municipios activos, con impuestos, que no tengan cargado el calendario del año en curso.
  describe('municipios sin calendario y años recién agregados', () => {
    const settings = [config('vil', [loaded(2026, '2026-01-08', 'Ana')])]
    const municipalities = [
      municipality('vil'),
      municipality('ric'),
      municipality('gar'),
      municipality('off', false), // inactivo
      municipality('none', true, false), // sin impuestos activos
    ]

    it('no se les avisa a los que ya cargaron el año, a los inactivos ni a los sin impuestos', () => {
      const ids = municipalitiesWithoutCalendar(municipalities, settings, null, 2026).map(
        (m) => m.id,
      )
      expect(ids).toEqual(['ric', 'gar'])
    })

    it('con municipio elegido, solo se mira ese', () => {
      const pick = (id: string | null) =>
        municipalitiesWithoutCalendar(municipalities, settings, id, 2026).map((m) => m.id)
      expect(pick('vil')).toEqual([])
      expect(pick('ric')).toEqual(['ric'])
      expect(pick(null)).toEqual(['ric', 'gar'])
    })

    it('si ese año no está cargado, entran todos los que tienen impuestos', () => {
      const ids = municipalitiesWithoutCalendar(municipalities, [], null, 2025).map((m) => m.id)
      expect(ids).toEqual(['vil', 'ric', 'gar'])
    })

    it('un municipio sin configuración cargada también se le avisa', () => {
      expect(municipalitiesWithoutCalendar([municipality('nue')], [], null, 2026)).toHaveLength(1)
    })

    it('al guardar, los años recién agregados quedan cargados y los otros conservan su fecha', () => {
      const calendars = [newCalendar(2027), loaded(2026, '2026-01-08', 'Ana')]
      const result = withUploads(calendars, 'Luis', '2026-11-16')
      expect(result[0].uploaded).toEqual({ date: '2026-11-16', by: 'Luis' })
      expect(result[1].uploaded).toEqual({ date: '2026-01-08', by: 'Ana' })
    })
  })
})
