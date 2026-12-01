import { CANAL_CAMBIOS } from './constantes'

// Para el dashboard: se entera de que FormMaker publicó o el consumidor envió algo sin recargar.
// Solo funciona en el origen del puente (BroadcastChannel no cruza orígenes).
export function escucharCambios(alCambiar: (op: string) => void): () => void {
  if (typeof BroadcastChannel === 'undefined') return () => {}

  const canal: BroadcastChannel = new BroadcastChannel(CANAL_CAMBIOS)
  canal.onmessage = (evento: MessageEvent<{ op: string }>) => alCambiar(evento.data.op)

  return () => canal.close()
}
