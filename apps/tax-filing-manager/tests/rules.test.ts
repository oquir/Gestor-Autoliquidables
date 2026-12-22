import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  CORRECTION_REJECTION_PENALTY,
  LATE_FILING_CAP,
  MONTHS_FOR_DOWNWARD_CORRECTION,
  MONTHS_TO_REMIT,
  MONTHS_TO_RESOLVE_CORRECTION,
  STATUTORY_PENALTIES,
  SUMMONS_LATE_FILING_CAP,
  UVT,
  calculatedPenalty,
  calculatedValue,
  correctionChain,
  correctionSituation,
  correctionToResolve,
  currentCorrection,
  currentOfChain,
  downwardCorrectionLimit,
  earlyPaymentPercentage,
  isDownwardCorrection,
  lateFilingPenalty,
  lowestValue,
  overpayment,
  paymentStatus,
  remittanceLimit,
  replaced,
  roundToThousand,
  taxDue,
  termInMonths,
} from '../src/lib/rules'
import type { Declaration, Line, MunicipalityConfig, Payment } from '../src/types'

/** La fecha fija del reloj */
const TODAY = '2026-11-16'

/** Tramos de pronto pago de un año gravable. */
type Tiers = MunicipalityConfig['earlyPayment']['byFiscalYear'][number]['tiers']

/** Declaración de prueba: solo los campos que leen estas pruebas. */
const decl = (over: Partial<Declaration> = {}): Declaration =>
  ({
    id: 'd1',
    municipalityId: 'vil',
    tax: 'ica',
    kind: 'initial',
    frequency: 'annual',
    period: 1,
    number: '1',
    invoiceNumber: 1,
    filingDate: '2026-03-10',
    dueDate: '2026-03-09',
    lines: [],
    totalToPay: 0,
    creditBalance: 0,
    attachments: [],
    ...over,
  }) as Declaration

/** Renglón de la liquidación. */
const line = (code: string, value: number): Line => ({ code, concept: code, value })

/** Pago de prueba de una declaración. */
const payment = (value: number, declarationId = 'd1'): Payment => ({
  id: 'p1',
  declarationId,
  date: '2026-04-01',
  value,
  method: 'PSE',
})

/** ReteICA con vencimiento el 31 de marzo de 2026 */
const reteica = (over: Partial<Declaration> = {}): Declaration =>
  decl({ tax: 'reteica', totalToPay: 500000, dueDate: '2026-03-31', ...over })

/** Configuración solo con el pronto pago del año gravable */
const earlyCfg = (
  isActive: boolean,
  byFiscalYear: MunicipalityConfig['earlyPayment']['byFiscalYear'],
): MunicipalityConfig =>
  ({ municipalityId: 'vil', earlyPayment: { isActive, byFiscalYear } }) as MunicipalityConfig

/** La situación de corrección de una declaración al día de hoy */
const situation = (d: Declaration) => correctionSituation(d, TODAY)

describe('reglas del dominio', () => {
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

  // La corrección baja el valor a pagar o sube el saldo a favor de la que corrige
  describe('corrección a la baja', () => {
    // La liquidación de la corrección sale del renglón 38 (ICA)
    it('calculatedValue toma el total liquidado de la corrección', () => {
      expect(calculatedValue(decl({ lines: [line('38', 750000)] }))).toBe(750000)
      expect(calculatedValue(decl({ tax: 'reteica', lines: [line('T', 320000)] }))).toBe(320000)
      expect(calculatedValue(decl({ totalToPay: 480000 }))).toBe(480000)
    })

    it('taxDue toma el impuesto a cargo de cada formulario', () => {
      expect(taxDue(decl({ lines: [line('25', 900000)] }))).toBe(900000)
      expect(taxDue(decl({ tax: 'reteica', lines: [line('18', 150000)] }))).toBe(150000)
      expect(taxDue(decl({ tax: 'selfWithholding', lines: [line('2', 80000)] }))).toBe(80000)
      expect(taxDue(decl())).toBe(0)
    })

    // Las sanciones que liquida la declaración: el renglón 31 del ICA o la "S" de la retención
    it('calculatedPenalty suma las sanciones liquidadas', () => {
      const d = decl({ lines: [line('31', 524000), line('25', 900000)] })
      expect(calculatedPenalty(d)).toBe(524000)
      expect(calculatedPenalty(decl({ tax: 'reteica', lines: [line('S', 100000)] }))).toBe(100000)
      expect(calculatedPenalty(decl())).toBe(0)
    })

    // Solo una corrección puede ser a la baja, y solo si baja el valor o sube el saldo.
    it('bajar el valor a pagar hace la corrección a la baja', () => {
      const corrected = decl({ lines: [line('38', 1000000)] })
      const d = decl({ kind: 'correction', lines: [line('38', 700000)] })
      expect(isDownwardCorrection(d, corrected)).toBe(true)
    })

    it('subir el saldo a favor también es corrección a la baja', () => {
      const corrected = decl({ lines: [line('38', 1000000)], creditBalance: 50000 })
      const d = decl({ kind: 'correction', lines: [line('38', 1000000)], creditBalance: 150000 })
      expect(isDownwardCorrection(d, corrected)).toBe(true)
    })

    it('una corrección al alza o sin diferencia no es a la baja', () => {
      const corrected = decl({ lines: [line('38', 700000)] })
      const up = decl({ kind: 'correction', lines: [line('38', 1000000)] })
      const same = decl({ kind: 'correction', lines: [line('38', 700000)] })
      expect(isDownwardCorrection(up, corrected)).toBe(false)
      expect(isDownwardCorrection(same, corrected)).toBe(false)
    })

    it('si no es corrección, o no hay declaración que corregir, no aplica', () => {
      const corrected = decl({ lines: [line('38', 1000000)] })
      const d = decl({ kind: 'correction', lines: [line('38', 1)] })
      expect(isDownwardCorrection(decl({ lines: [line('38', 1)] }), corrected)).toBe(false)
      expect(isDownwardCorrection(d, undefined)).toBe(false)
    })

    it('lowestValue suma lo que baja del valor a pagar y lo que sube del saldo a favor', () => {
      const corrected = decl({ lines: [line('38', 1000000)], creditBalance: 50000 })
      const d = decl({ kind: 'correction', lines: [line('38', 700000)], creditBalance: 150000 })
      expect(lowestValue(d, corrected)).toBe(400000)
    })

    it('si la corrección no baja nada, lowestValue es 0', () => {
      const corrected = decl({ lines: [line('38', 700000)], creditBalance: 50000 })
      const d = decl({ kind: 'correction', lines: [line('38', 1000000)], creditBalance: 10000 })
      expect(lowestValue(d, corrected)).toBe(0)
    })

    // Lo pagado con la que se corrige por encima de lo liquidado es pago en exceso, no saldo a favor
    it('overpayment es lo pagado de más contra lo que liquida la corrección', () => {
      const d = decl({ lines: [line('—', 1000000), line('38', 700000)] })
      expect(overpayment(d)).toBe(300000)
    })

    it('si lo pagado no supera lo liquidado no hay pago en exceso', () => {
      const d = decl({ lines: [line('—', 500000), line('38', 700000)] })
      expect(overpayment(d)).toBe(0)
      expect(overpayment(decl({ lines: [line('38', 700000)] }))).toBe(0)
    })

    it('los plazos y topes de la corrección', () => {
      expect(MONTHS_FOR_DOWNWARD_CORRECTION).toBe(12)
      expect(MONTHS_TO_RESOLVE_CORRECTION).toBe(6)
      expect(CORRECTION_REJECTION_PENALTY).toBe(0.2)
    })

    it('el plazo para corregir a la baja es un año después del vencimiento', () => {
      expect(downwardCorrectionLimit('2026-06-30')).toBe('2027-06-30')
      // El 28 de febrero de 2027 cae en domingo: el plazo pasa al lunes siguiente
      expect(downwardCorrectionLimit('2026-02-28')).toBe('2027-03-01')
    })

    it('sin solicitud de corrección no hay situación', () => {
      expect(correctionSituation(decl(), TODAY)).toBeUndefined()
    })

    // El municipio tiene 6 meses desde la radicación para resolverla, si no responde, se acepta sola
    it('en plazo, la solicitud está por resolver', () => {
      const d = decl({
        filingDate: '2026-06-30',
        correctionApplication: { status: 'pending', reason: 'Base gravable mal calculada' },
      })
      expect(correctionSituation(d, '2026-09-10')?.status).toBe('to_resolve')
      expect(correctionSituation(d, '2026-12-30')).toEqual({
        status: 'to_resolve',
        limit: '2026-12-30',
        reason: 'Base gravable mal calculada',
      })
    })

    it('pasados los 6 meses sin respuesta, se acepta sola por silencio', () => {
      const d = decl({
        filingDate: '2026-06-30',
        correctionApplication: { status: 'pending', reason: 'Base gravable mal calculada' },
      })
      expect(correctionSituation(d, '2026-12-31')).toEqual({
        status: 'accepted_by_silence',
        limit: '2026-12-30',
        date: '2026-12-30',
        reason: 'Base gravable mal calculada',
      })
    })

    it('una solicitud ya resuelta conserva su estado, su fecha y quién la resolvió', () => {
      const d = decl({
        filingDate: '2026-06-30',
        correctionApplication: { status: 'accepted', reason: 'r', date: '2026-08-01', by: 'Ana' },
      })
      expect(correctionSituation(d, TODAY)).toEqual({
        status: 'accepted',
        reason: 'r',
        date: '2026-08-01',
        by: 'Ana',
        limit: '2026-12-30',
      })
    })

    it('la corrección reemplaza a la que corrige cuando ya se resolvió o no había solicitud', () => {
      expect(currentCorrection(undefined)).toBe(true)
      expect(currentCorrection({ status: 'accepted', limit: 'x', reason: 'r' })).toBe(true)
      expect(currentCorrection({ status: 'accepted_by_silence', limit: 'x', reason: 'r' })).toBe(
        true,
      )
      expect(correctionToResolve(undefined)).toBe(false)
    })

    it('mientras esté por resolver o rechazada, la solicitud no reemplaza nada', () => {
      const toResolve = { status: 'to_resolve' as const, limit: 'x', reason: 'r' }
      const rejected = {
        status: 'rejected' as const,
        limit: 'x',
        reason: 'r',
        date: '2026-08-01',
        by: 'Ana',
      }
      expect(currentCorrection(toResolve)).toBe(false)
      expect(currentCorrection(rejected)).toBe(false)
      expect(correctionToResolve(toResolve)).toBe(true)
    })

    // Solo la corrección vigente reemplaza a la que corrige
    it('replaced junta las declaraciones que ya reemplazó una corrección vigente', () => {
      const initial = decl({ id: 'i1' })
      const c1 = decl({ id: 'c1', kind: 'correction', correctsId: 'i1' })
      const c2 = decl({ id: 'c2', kind: 'correction', correctsId: 'c1' })
      const pending = decl({
        id: 'p1',
        kind: 'correction',
        correctsId: 'i1',
        filingDate: '2026-06-30',
        correctionApplication: { status: 'pending', reason: 'r' },
      })
      const all = [initial, c1, c2, pending]
      expect(replaced(all, situation)).toEqual(new Set(['i1', 'c1']))
      expect(replaced([initial, pending], situation)).toEqual(new Set())
    })

    // La cadena de correcciones de un periodo, ordenada por fecha de presentación
    it('correctionChain reúne la cadena desde cualquier eslabón y la ordena', () => {
      const i1 = decl({ id: 'i1', filingDate: '2026-03-10' })
      const c1 = decl({ id: 'c1', kind: 'correction', correctsId: 'i1', filingDate: '2026-06-10' })
      const c2 = decl({ id: 'c2', kind: 'correction', correctsId: 'c1', filingDate: '2026-09-10' })
      const all = [c2, i1, c1]
      expect(correctionChain(i1, all).map((d) => d.id)).toEqual(['i1', 'c1', 'c2'])
    })

    it('una cadena mal cargada que apunta hacia atrás no se cuelga', () => {
      const a = decl({ id: 'a', kind: 'correction', correctsId: 'b', filingDate: '2026-06-10' })
      const b = decl({ id: 'b', kind: 'correction', correctsId: 'a', filingDate: '2026-03-10' })
      expect(correctionChain(a, [a, b]).map((d) => d.id)).toEqual(['b', 'a'])
      // Si apunta a una declaración que no existe, se queda en la que corrige
      const orphan = decl({
        id: 'x',
        kind: 'correction',
        correctsId: 'nope',
        filingDate: '2026-06-10',
      })
      expect(correctionChain(orphan, [orphan]).map((d) => d.id)).toEqual(['x'])
    })

    // La vigente es la última resuelta de la cadena: la que está por resolver todavía no reemplaza
    it('currentOfChain devuelve la declaración vigente de la cadena', () => {
      const i1 = decl({ id: 'i1', filingDate: '2026-03-10' })
      const c1 = decl({ id: 'c1', kind: 'correction', correctsId: 'i1', filingDate: '2026-06-10' })
      const pending = decl({
        id: 'p1',
        kind: 'correction',
        correctsId: 'c1',
        filingDate: '2026-09-10',
        correctionApplication: { status: 'pending', reason: 'r' },
      })
      expect(currentOfChain(correctionChain(i1, [i1, c1, pending]), situation)?.id).toBe('c1')
      // Aceptada la solicitud, la última corrección pasa a ser la vigente
      const accepted = decl({
        id: 'p1',
        kind: 'correction',
        correctsId: 'c1',
        filingDate: '2026-09-10',
        correctionApplication: { status: 'accepted', reason: 'r', date: '2026-10-01', by: 'Ana' },
      })
      expect(currentOfChain(correctionChain(i1, [i1, c1, accepted]), situation)?.id).toBe('p1')
    })
  })

  // Sanción por extemporaneidad: la tasa del municipio por cada mes
  describe('sanción por extemporaneidad', () => {
    it('los topes de ley son los que fija la Ley 788 de 2002', () => {
      expect(STATUTORY_PENALTIES).toEqual({
        lateFiling: 5,
        summonsLateFiling: 10,
        correction: 10,
        summonsCorrection: 20,
        minimumUvt: 10,
      })
      expect(LATE_FILING_CAP).toBe(100)
      expect(SUMMONS_LATE_FILING_CAP).toBe(200)
    })

    // En plazo no hay sanción: el retraso se cuenta desde el vencimiento
    it('quien presenta en plazo no paga sanción', () => {
      expect(lateFilingPenalty(100000000, 0, STATUTORY_PENALTIES)).toBe(0)
      expect(lateFilingPenalty(100000000, -5, STATUTORY_PENALTIES)).toBe(0)
    })

    it('la tasa se aplica por cada mes o fracción de retraso', () => {
      // De 1 a 30 días cuenta como un mes: 5 % del impuesto a cargo
      expect(lateFilingPenalty(100000000, 1, STATUTORY_PENALTIES)).toBe(5000000)
      expect(lateFilingPenalty(100000000, 30, STATUTORY_PENALTIES)).toBe(5000000)
      // De 31 a 60 días son dos meses: 10 %
      expect(lateFilingPenalty(100000000, 31, STATUTORY_PENALTIES)).toBe(10000000)
      expect(lateFilingPenalty(100000000, 61, STATUTORY_PENALTIES)).toBe(15000000)
    })

    it('la sanción no pasa del tope del artículo 641', () => {
      // 20 meses ya dan el 100 % del impuesto; el día 601 sigue en el tope
      expect(lateFilingPenalty(100000000, 600, STATUTORY_PENALTIES)).toBe(100000000)
      expect(lateFilingPenalty(100000000, 601, STATUTORY_PENALTIES)).toBe(100000000)
    })

    it('después del emplazamiento rige el artículo 642: tasa y tope dobles', () => {
      expect(lateFilingPenalty(100000000, 1, STATUTORY_PENALTIES, true)).toBe(10000000)
      expect(lateFilingPenalty(100000000, 601, STATUTORY_PENALTIES, true)).toBe(200000000)
    })

    it('sin impuesto a cargo, la sanción es la mínima de diez UVT', () => {
      // 10 UVT = 523.740, redondeado al mil más cercano: 524.000, en 2026
      expect(lateFilingPenalty(1000, 31, STATUTORY_PENALTIES)).toBe(524000)
      expect(roundToThousand(10 * UVT)).toBe(524000)
    })

    it('el municipio solo puede bajar la tasa, nunca subirla', () => {
      const lowered = { ...STATUTORY_PENALTIES, lateFiling: 3 }
      expect(lateFilingPenalty(10000000, 31, lowered)).toBe(600000)
    })
  })

  // La retención se consigna dentro de los 2 meses siguientes al vencimiento
  describe('plazo de 2 meses para consignar la retención', () => {
    /** Configuración solo con el plazo de 2 meses que el municipio da a la retención. */
    const cfg = (twoMonths: boolean): MunicipalityConfig =>
      ({ municipalityId: 'vil', withholdingPaymentInTwoMonths: twoMonths }) as MunicipalityConfig

    it('el plazo son dos meses desde el vencimiento', () => {
      expect(MONTHS_TO_REMIT).toBe(2)
      expect(termInMonths('2026-03-15', 2)).toBe('2026-05-15')
      // El 31 de mayo de 2026 cae en domingo: el plazo pasa al lunes 1 de junio
      expect(remittanceLimit('2026-03-31')).toBe('2026-06-01')
    })

    it('si el plazo cae en fin de semana, pasa al día hábil siguiente', () => {
      // El 7 de marzo de 2026 es sábado.
      expect(termInMonths('2026-01-07', 2)).toBe('2026-03-09')
      // El 31 de diciembre más 2 meses da el 28 de febrero, sábado, y el 1 de marzo es domingo
      expect(termInMonths('2025-12-31', 2)).toBe('2026-03-02')
    })

    it('dentro del plazo, sin pago total queda sin pago o parcial, no ineficaz', () => {
      const d = reteica({ filingDate: '2026-03-30' })
      expect(paymentStatus(d, [], cfg(true), '2026-05-15')).toBe('no_payment')
      expect(paymentStatus(d, [payment(200000)], cfg(true), '2026-05-15')).toBe('partial')
    })

    it('justo en el último día del plazo todavía cuenta', () => {
      const d = reteica({ filingDate: '2026-03-30' })
      expect(paymentStatus(d, [payment(200000)], cfg(true), '2026-06-01')).toBe('partial')
    })

    it('un día después del plazo, sin pago total queda ineficaz', () => {
      const d = reteica({ filingDate: '2026-03-30' })
      expect(paymentStatus(d, [payment(200000)], cfg(true), '2026-06-02')).toBe('ineffective')
      expect(paymentStatus(d, [], cfg(true), '2026-06-02')).toBe('ineffective')
    })

    it('presentada tarde, el plazo no corre: sin pago total es ineficaz', () => {
      const d = reteica({ filingDate: '2026-04-02' })
      expect(paymentStatus(d, [payment(200000)], cfg(true), '2026-05-15')).toBe('ineffective')
    })

    it('si el municipio no da el plazo, sin pago total es ineficaz', () => {
      const d = reteica({ filingDate: '2026-03-30' })
      expect(paymentStatus(d, [payment(200000)], cfg(false), '2026-05-15')).toBe('ineffective')
      expect(paymentStatus(d, [payment(200000)], undefined, '2026-05-15')).toBe('ineffective')
    })

    it('con el pago completo, la retención está pagada pase lo que pase', () => {
      const d = reteica({ filingDate: '2026-04-02' })
      expect(paymentStatus(d, [payment(500000)], cfg(false), '2026-12-31')).toBe('paid')
    })
  })

  // El concejo fija los tramos de pronto pago por año gravable, por fuera de ellos no hay descuento
  describe('descuento por pronto pago', () => {
    const yearCfg = (isActive: boolean, tiers: Tiers) =>
      earlyCfg(isActive, [{ fiscalYear: 2025, tiers }])

    it('un pago dentro del tramo recibe su porcentaje', () => {
      const c = yearCfg(true, [{ from: '2026-02-01', to: '2026-02-28', percentage: 10 }])
      expect(earlyPaymentPercentage(c, 2025, '2026-02-15')).toBe(10)
    })

    it('los extremos del tramo son inclusivos', () => {
      const c = yearCfg(true, [{ from: '2026-02-01', to: '2026-02-28', percentage: 10 }])
      expect(earlyPaymentPercentage(c, 2025, '2026-02-01')).toBe(10)
      expect(earlyPaymentPercentage(c, 2025, '2026-02-28')).toBe(10)
      expect(earlyPaymentPercentage(c, 2025, '2026-01-31')).toBe(0)
      expect(earlyPaymentPercentage(c, 2025, '2026-03-01')).toBe(0)
    })

    it('un año pasado sin tramos no recibe descuento', () => {
      const c = yearCfg(true, [{ from: '2026-02-01', to: '2026-02-28', percentage: 10 }])
      expect(earlyPaymentPercentage(c, 2024, '2026-02-15')).toBe(0)
      expect(earlyPaymentPercentage(c, 2026, '2026-02-15')).toBe(0)
    })

    it('si el municipio apagó el descuento, ningún año lo tiene', () => {
      const c = yearCfg(false, [{ from: '2026-02-01', to: '2026-02-28', percentage: 10 }])
      expect(earlyPaymentPercentage(c, 2025, '2026-02-15')).toBe(0)
    })

    it('con varios tramos, se aplica el que contiene la fecha', () => {
      const c = yearCfg(true, [
        { from: '2026-02-01', to: '2026-02-28', percentage: 10 },
        { from: '2026-03-01', to: '2026-03-15', percentage: 5 },
      ])
      expect(earlyPaymentPercentage(c, 2025, '2026-03-10')).toBe(5)
      expect(earlyPaymentPercentage(c, 2025, '2026-03-20')).toBe(0)
    })
  })
})
