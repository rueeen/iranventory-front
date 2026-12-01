export type TipoMovimiento =
  | 'SALDO_INICIAL'
  | 'ENTRADA_COMPRA'
  | 'ALTA_MANUAL'
  | 'IMPORTACION'
  | 'RESERVA_PRESTAMO'
  | 'LIBERACION_RESERVA'
  | 'ENTREGA_PRESTAMO'
  | 'DEVOLUCION_PRESTAMO'
  | 'PERDIDA_PRESTAMO'
  | 'ENVIO_MANTENCION'
  | 'RETORNO_MANTENCION'
  | 'BAJA'
  | 'AJUSTE'

export type MovimientoStock = {
  id: number
  fecha: string
  tipo: TipoMovimiento
  tipo_display: string
  tipo_equipo: number
  tipo_equipo_nombre: string
  unidad: number | null
  unidad_codigo: string | null
  cantidad: number
  variacion: number
  saldo_disponible: number | null
  saldo_total: number | null
  usuario_nombre: string | null
  prestamo: number | null
  prestamo_numero: string | number | null
  orden_compra: number | null
  orden_compra_numero: string | null
  registro_mantencion: number | null
  observacion: string
}

export type FiltrosKardex = {
  tipo_equipo?: number
  unidad?: number
  tipo?: TipoMovimiento[]
  prestamo?: number
  orden_compra?: number
  usuario?: number
  desde?: string
  hasta?: string
  search?: string
}
