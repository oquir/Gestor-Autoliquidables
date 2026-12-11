import { describe, expect, it } from 'vitest'
import { FORM_TYPES, RIT_FORM_TYPES, RIT_TIPO_SOLICITUD } from '../../src/constants/formType'
import { hasPdfDesign, isRitFormType } from '../../src/lib/formType/formType'

describe('tipo de formulario', () => {
  it('los tres tramites del RIT son RIT; las declaraciones y el vacio no', () => {
    expect(isRitFormType('rit_inscripcion')).toBe(true)
    expect(isRitFormType('rit_actualizacion')).toBe(true)
    expect(isRitFormType('rit_cancelacion')).toBe(true)
    expect(isRitFormType('industria_comercio')).toBe(false)
    expect(isRitFormType('autorretencion')).toBe(false)
    expect(isRitFormType(null)).toBe(false)
  })

  it('solo las declaraciones tienen PDF; sin tipo se sigue mostrando', () => {
    expect(hasPdfDesign('industria_comercio')).toBe(true)
    expect(hasPdfDesign('retencion_industria_comercio')).toBe(true)
    expect(hasPdfDesign(null)).toBe(true)
    expect(hasPdfDesign('rit_inscripcion')).toBe(false)
    expect(hasPdfDesign('rit_cancelacion')).toBe(false)
  })

  it('cada tramite tiene su idTipoSolicitud y su tarjeta, sin repetir', () => {
    expect(RIT_TIPO_SOLICITUD).toEqual({
      rit_inscripcion: 1,
      rit_actualizacion: 2,
      rit_cancelacion: 3,
    })
    expect(RIT_FORM_TYPES.map((option) => option.value)).toEqual([
      'rit_inscripcion',
      'rit_actualizacion',
      'rit_cancelacion',
    ])

    const values: string[] = FORM_TYPES.map((option) => option.value)
    expect(new Set(values).size).toBe(values.length)
  })
})
