export type Notificacion = {
  id: number
  tipo: string
  titulo: string
  mensaje: string
  url: string
  leida: boolean
  fecha: string
}

export type FiltrosNotificaciones = { leida?: boolean; page?: number }

export type ResumenNotificaciones = {
  no_leidas: number
  contadores: {
    prestamos_atrasados: number
    solicitudes_pendientes: number
    por_preparar: number
    mantenciones_vencidas: number
    stock_bajo: number
    requieren_revision: number
  }
}
