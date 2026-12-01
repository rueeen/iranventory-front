import type { Paginated } from '../types/api'
import type { FiltrosNotificaciones, Notificacion, ResumenNotificaciones } from '../types/notificaciones'
import { client } from './client'

const ruta = '/api/notificaciones/'

export async function obtenerNotificaciones(filtros: FiltrosNotificaciones = {}): Promise<Paginated<Notificacion>> {
  const { data } = await client.get<Paginated<Notificacion>>(ruta, { params: filtros })
  return data
}

export async function marcarLeida(id: number): Promise<void> {
  await client.post(`${ruta}${id}/marcar-leida/`)
}

export async function marcarTodasLeidas(): Promise<{ actualizadas: number }> {
  const { data } = await client.post<{ actualizadas: number }>(`${ruta}marcar-todas-leidas/`)
  return data
}

export async function obtenerResumenNotificaciones(): Promise<ResumenNotificaciones> {
  const { data } = await client.get<ResumenNotificaciones>(`${ruta}resumen/`)
  return data
}
