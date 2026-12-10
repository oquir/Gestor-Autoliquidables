import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  logShortcutError,
  registerDevStore,
  warnIfStaleStore,
} from '../../src/lib/devStaleStore/devStaleStore'

describe('devStaleStore', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('no avisa si el store es el ultimo registrado', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const store: object = {}
    registerDevStore('prueba-vigente', store)

    expect(warnIfStaleStore('prueba-vigente', store)).toBe(false)
    expect(errorSpy).not.toHaveBeenCalled()
  })

  it('avisa y pide recargar si se registro un store mas nuevo con ese nombre', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const viejo: object = {}
    registerDevStore('prueba-recarga', viejo)
    registerDevStore('prueba-recarga', {})

    expect(warnIfStaleStore('prueba-recarga', viejo)).toBe(true)
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Recarga la página'))
  })

  it('no avisa de un nombre que nunca se registro', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(warnIfStaleStore('prueba-sin-registro', {})).toBe(false)
    expect(errorSpy).not.toHaveBeenCalled()
  })

  it('el error de un atajo sale a la consola con el error original', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const error: Error = new Error('fallo')

    logShortcutError(error)

    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('recárgala'), error)
  })
})
