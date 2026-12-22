import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { generateData } from '../src/data/generate'
import { PERIOD_NAMES } from '../src/constants/calendar'
import { STATUTORY_PENALTIES } from '../src/lib/rules'
import type { Data, Tax } from '../src/types'

/** La fecha de la demo */
const TODAY = '2026-10-21'
/** Desde cuándo hay bitácora en la demo */
const LOG_FROM = '2026-08-01'

/** Los tres formularios del calendario */
const TAXES: Tax[] = ['ica', 'reteica', 'selfWithholding']

/** Fecha en formato AAAA-MM-DD */
const ISO = /^\d{4}-\d{2}-\d{2}$/

/** Los datos de la demo, generados una sola vez con el reloj fijo */
let demo: Data | undefined
const data = () => {
  demo ??= generateData()
  return demo
}

/** Ids de una colección */
const ids = (list: { id: string }[]) => list.map((x) => x.id)

/** Registros cuyo apuntador no existe en la colección de destino */
const orphans = <T>(list: T[], ref: (item: T) => string | undefined, valid: Set<string>) =>
  list.filter((item) => {
    const id = ref(item)
    return id !== undefined && !valid.has(id)
  })

/** Garzón: el municipio de la demo que no tiene RIT */
const garzon = (d: Data) => d.municipalities.find((m) => m.name === 'Garzón')!

describe('datos de la demo', () => {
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

  // Con la misma semilla y la misma fecha, la demo sale idéntica
  describe('determinismo', () => {
    it('dos generaciones con la misma semilla y la misma fecha dan el mismo resultado', () => {
      const first = generateData()
      // Que no esté vacía: dos colecciones vacías también serían "iguales"
      expect(first.registrations).toHaveLength(80)
      expect(first.declarations.length).toBeGreaterThan(100)
      expect(generateData()).toEqual(first)
    })

    it('con el reloj en otro día los datos cambian, por eso se fija la fecha', () => {
      const base = data()
      vi.setSystemTime(new Date('2026-10-22T12:00:00Z'))
      expect(generateData()).not.toEqual(base)
    })
  })

  // Garzón no tiene RIT en el aplicativo
  describe('Garzón sin inscripciones', () => {
    it('ninguna inscripción es de Garzón, y Garzón no tiene RIT', () => {
      const d = data()
      expect(garzon(d).rit).toBe(false)
      expect(d.registrations.filter((r) => r.municipalityId === garzon(d).id)).toEqual([])
    })

    it('los municipios con RIT sí tienen inscripciones', () => {
      const d = data()
      for (const m of d.municipalities.filter((x) => x.rit)) {
        const count = d.registrations.filter((r) => r.municipalityId === m.id).length
        expect({ municipio: m.name, inscripciones: count > 0 }).toEqual({
          municipio: m.name,
          inscripciones: true,
        })
      }
    })

    it('las declaraciones de Garzón no traen inscrito asociado', () => {
      const d = data()
      const garzonOnes = d.declarations.filter((x) => x.municipalityId === garzon(d).id)
      expect(garzonOnes.length).toBeGreaterThan(0)
      expect(garzonOnes.every((x) => x.registrationId === undefined)).toBe(true)
    })
  })

  // la demo nunca debe apuntar a algo que no existe porque es el esqueleto de la base real
  describe('integridad referencial', () => {
    it('ninguna colección tiene ids repetidos', () => {
      const d = data()
      const collections: Record<string, { id: string }[]> = {
        municipios: d.municipalities,
        usuarios: d.users,
        inscripciones: d.registrations,
        tramites: d.registrations.flatMap((r) => r.ritChanges),
        declaraciones: d.declarations,
        pagos: d.payments,
        cheques: d.checks,
        emplazamientos: d.summonses,
      }
      for (const [label, list] of Object.entries(collections)) {
        const repetidos = list.length - new Set(ids(list)).size
        expect({ label, repetidos }).toEqual({ label, repetidos: 0 })
      }
      const logRepetidos = d.auditLog.length - new Set(d.auditLog.map((l) => l.id)).size
      expect(logRepetidos).toBe(0)
    })

    it('las declaraciones apuntan a su municipio y a su inscrito', () => {
      const d = data()
      const municipalities = new Set(ids(d.municipalities))
      const registrations = new Map(d.registrations.map((r) => [r.id, r]))
      expect(orphans(d.declarations, (x) => x.municipalityId, municipalities)).toEqual([])
      expect(
        orphans(d.declarations, (x) => x.registrationId, new Set(registrations.keys())),
      ).toEqual([])
      // Y el inscrito es del mismo municipio que la declaración
      const otros = d.declarations.filter((x) => {
        const reg = x.registrationId ? registrations.get(x.registrationId) : undefined
        return reg !== undefined && reg.municipalityId !== x.municipalityId
      })
      expect(otros.map((x) => x.id)).toEqual([])
    })

    it('los pagos, los cheques y los emplazamientos apuntan a lo que existe', () => {
      const d = data()
      const declarations = new Set(ids(d.declarations))
      const registrations = new Map(d.registrations.map((r) => [r.id, r]))
      expect(orphans(d.payments, (p) => p.declarationId, declarations)).toEqual([])
      expect(orphans(d.checks, (c) => c.declarationId, declarations)).toEqual([])
      expect(orphans(d.summonses, (s) => s.municipalityId, new Set(ids(d.municipalities)))).toEqual(
        [],
      )
      const wrongCorrection = d.summonses.filter(
        (s) => s.kind === 'correct' && !declarations.has(s.declarationId),
      )
      expect(wrongCorrection.map((s) => s.id)).toEqual([])
      // Los que van a declarar apuntan a un inscrito existente del mismo municipio
      const wrongFile = d.summonses.filter(
        (s) =>
          s.kind === 'file' &&
          (!registrations.has(s.registrationId) ||
            registrations.get(s.registrationId)?.municipalityId !== s.municipalityId),
      )
      expect(wrongFile.map((s) => s.id)).toEqual([])
    })

    it('usuarios, configuración, actividades, historial y bitácora apuntan a municipios', () => {
      const d = data()
      const municipalities = new Set(ids(d.municipalities))
      const users = new Set(ids(d.users))
      const sinMunicipio = d.users.filter(
        (u) => u.municipalityId !== null && !municipalities.has(u.municipalityId),
      )
      expect(sinMunicipio).toEqual([])
      expect(orphans(d.settingsList, (c) => c.municipalityId, municipalities)).toEqual([])
      expect(orphans(d.activities, (a) => a.municipalityId, municipalities)).toEqual([])
      expect(orphans(d.collectionHistory, (h) => h.municipalityId, municipalities)).toEqual([])
      expect(d.auditLog.filter((l) => !users.has(l.user.id))).toEqual([])
      const logSinMunicipio = d.auditLog.filter(
        (l) => l.municipalityId !== null && !municipalities.has(l.municipalityId),
      )
      expect(logSinMunicipio).toEqual([])
      // Cada municipio tiene su gente, su configuración y sus actividades
      for (const m of d.municipalities) {
        expect(d.users.some((u) => u.municipalityId === m.id)).toBe(true)
      }
      expect(d.settingsList.map((c) => c.municipalityId).sort()).toEqual(
        ids(d.municipalities).sort(),
      )
      const claves = d.activities.map((a) => `${a.municipalityId}|${a.fiscalYear}`).sort()
      const esperado = ids(d.municipalities)
        .flatMap((id) => [2024, 2025, 2026].map((year) => `${id}|${year}`))
        .sort()
      expect(claves).toEqual(esperado)
    })
  })

  // Montos y fechas que no pueden salir mal en pantalla
  describe('montos y fechas válidos', () => {
    it('ningún monto es negativo y los pagos son mayores que cero', () => {
      const d = data()
      expect(d.payments.every((p) => p.value > 0)).toBe(true)
      expect(d.checks.every((c) => c.value > 0)).toBe(true)
      expect(d.declarations.every((x) => x.totalToPay >= 0 && x.creditBalance >= 0)).toBe(true)
      expect(d.declarations.every((x) => x.lines.every((l) => l.value >= 0))).toBe(true)
      const negativos = d.collectionHistory.filter(
        (h) => h.values.ica < 0 || h.values.reteica < 0 || h.values.selfWithholding < 0,
      )
      expect(negativos).toEqual([])
    })

    it('nadie declara ni paga después de la fecha de la demo', () => {
      const d = data()
      const tarde = d.declarations.filter((x) => x.filingDate > TODAY).map((x) => x.id)
      expect(tarde).toEqual([])
      const pagosTarde = d.payments.filter((p) => p.date > TODAY).map((p) => p.id)
      expect(pagosTarde).toEqual([])
    })

    it('todas las fechas tienen formato AAAA-MM-DD', () => {
      const d = data()
      expect(d.declarations.every((x) => ISO.test(x.filingDate) && ISO.test(x.dueDate))).toBe(true)
      expect(d.payments.every((p) => ISO.test(p.date))).toBe(true)
      expect(d.checks.every((c) => ISO.test(c.receiptDate))).toBe(true)
      expect(d.summonses.every((s) => ISO.test(s.notificationDate) && ISO.test(s.recordDate))).toBe(
        true,
      )
      expect(d.registrations.every((r) => r.ritChanges.every((n) => ISO.test(n.date)))).toBe(true)
    })

    it('el radicado y el número de factura son únicos en todas las declaraciones', () => {
      const d = data()
      expect(new Set(d.declarations.map((x) => x.number)).size).toBe(d.declarations.length)
      expect(new Set(d.declarations.map((x) => x.invoiceNumber)).size).toBe(d.declarations.length)
    })

    it('la bitácora está en su rango y ordenada de más reciente a más antigua', () => {
      const d = data()
      expect(d.auditLog.length).toBeGreaterThan(0)
      expect(d.auditLog.filter((l) => l.dateTime.slice(0, 10) < LOG_FROM)).toEqual([])
      expect(d.auditLog.filter((l) => l.dateTime.slice(0, 10) > TODAY)).toEqual([])
      const fechas = d.auditLog.map((l) => l.dateTime)
      const fueraDeOrden = fechas.filter((f, i) => i > 0 && fechas[i - 1] < f)
      expect(fueraDeOrden).toEqual([])
    })

    it('los emplazamientos se notificaron y se registraron a tiempo', () => {
      const d = data()
      expect(d.summonses.length).toBeGreaterThan(0)
      expect(d.summonses.filter((s) => s.notificationDate > s.recordDate)).toEqual([])
      expect(d.summonses.filter((s) => s.recordDate > TODAY)).toEqual([])
      expect(new Set(d.summonses.map((s) => s.number)).size).toBe(d.summonses.length)
    })
  })

  // Lo que cada municipio puede tener
  describe('restricciones propias de cada municipio', () => {
    it('las salidas a producción son solo de formularios activos', () => {
      const d = data()
      for (const m of d.municipalities) {
        for (const form of Object.keys(m.inProductionSince)) {
          const activo = form === 'rit' ? m.rit : m.taxes[form as Tax]
          const esperado = { municipio: m.id, form, activo: true }
          expect({ municipio: m.id, form, activo }).toEqual(esperado)
        }
        for (const tax of TAXES) {
          if (!m.taxes[tax]) continue
          const fecha = m.inProductionSince[tax]
          expect({ municipio: m.id, tax, fecha }).toEqual({
            municipio: m.id,
            tax,
            fecha: expect.any(String),
          })
        }
        if (m.rit) expect(m.inProductionSince.rit).toBeDefined()
      }
    })

    it('los municipios solo pueden bajar las sanciones de ley', () => {
      const d = data()
      const topes = Object.keys(STATUTORY_PENALTIES) as (keyof typeof STATUTORY_PENALTIES)[]
      for (const cfg of d.settingsList) {
        for (const tope of topes) {
          const excede = cfg.penalties[tope] > STATUTORY_PENALTIES[tope]
          expect({ municipio: cfg.municipalityId, tope, excede }).toEqual({
            municipio: cfg.municipalityId,
            tope,
            excede: false,
          })
        }
      }
    })

    it('cada calendario tiene los periodos de su periodicidad y sus fechas', () => {
      const d = data()
      for (const cfg of d.settingsList) {
        for (const cal of cfg.taxCalendar.byFiscalYear) {
          for (const tax of TAXES) {
            const f = cal[tax]
            const esperados = PERIOD_NAMES[f.frequency].map((_, i) => i + 1)
            expect(f.periods.map((p) => p.period)).toEqual(esperados)
            for (const p of f.periods) {
              expect(p.dates).toHaveLength(f.byDigit ? 10 : 1)
            }
          }
        }
      }
    })

    it('los tramos de pronto pago van de menor a mayor y no pasan del 100 %', () => {
      const d = data()
      for (const cfg of d.settingsList) {
        for (const anio of cfg.earlyPayment.byFiscalYear) {
          expect(anio.tiers.length).toBeGreaterThan(0)
          for (const tramo of anio.tiers) {
            expect(ISO.test(tramo.from) && ISO.test(tramo.to)).toBe(true)
            expect(tramo.from <= tramo.to).toBe(true)
            expect(tramo.percentage).toBeGreaterThan(0)
            expect(tramo.percentage).toBeLessThanOrEqual(100)
          }
        }
      }
    })
  })

  // La demo existe para mostrar estos casos en pantalla, si desaparecen, las pantallas saldrían vacías
  describe('casos que la demo siempre trae', () => {
    it('tiene declaraciones por aprobar, correcciones, cheques, emplazamientos e historial', () => {
      const d = data()
      expect(d.declarations.some((x) => x.approval?.status === 'pending')).toBe(true)
      expect(d.declarations.some((x) => x.kind === 'correction')).toBe(true)
      expect(d.checks.length).toBeGreaterThan(0)
      expect(d.summonses.length).toBeGreaterThan(0)
      expect(d.payments.length).toBeGreaterThan(0)
      expect(d.collectionHistory).toHaveLength(108)
    })
  })
})
