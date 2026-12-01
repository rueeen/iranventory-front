import type { FiltrosNotificaciones } from '../types/notificaciones'
import type { FiltrosKardex } from '../types/kardex'
import type { ListParams } from '../types/api'

function resourceKeys(resource: string) {
  return {
    all: [resource] as const,
    lists: () => [resource, 'list'] as const,
    list: (params?: ListParams) => [resource, 'list', params ?? {}] as const,
    details: () => [resource, 'detail'] as const,
    detail: (id: number) => [resource, 'detail', id] as const,
  }
}

export const queryKeys = {
  planesMantencion: resourceKeys('planesMantencion'),
  planesActivosUnidad: (unidadId: number) => ['planesMantencion', 'activosPorUnidad', unidadId] as const,
  registrosMantencion: resourceKeys('registrosMantencion'),
  resumenMantencion: () => ['planesMantencion', 'resumen'] as const,
  capacidadesDocumentos: () => ['documentos', 'capacidades'] as const,
  categorias: resourceKeys('categorias'),
  carreras: resourceKeys('carreras'),
  asignaturas: resourceKeys('asignaturas'),
  ubicaciones: resourceKeys('ubicaciones'),
  movimientosStock: {
    all: ['movimientosStock'] as const,
    list: (filtros: FiltrosKardex, page: number) => ['movimientosStock', 'list', filtros, page] as const,
  },
  tiposEquipo: resourceKeys('tiposEquipo'),
  unidades: resourceKeys('unidades'),
  ordenesCompra: resourceKeys('ordenesCompra'),
  itemsOrdenCompra: resourceKeys('itemsOrdenCompra'),
  proveedores: resourceKeys('proveedores'),
  prestamos: resourceKeys('prestamos'),
  prestamosResumenAtrasos: () => ['prestamos', 'resumen-atrasos'] as const,
  notificaciones: {
    all: ['notificaciones'] as const,
    listas: (usuarioId: number) => ['notificaciones', 'lista', usuarioId] as const,
    lista: (filtros: FiltrosNotificaciones, usuarioId: number | undefined) =>
      ['notificaciones', 'lista', usuarioId, filtros] as const,
    resumen: (usuarioId?: number) => usuarioId === undefined
      ? ['notificaciones', 'resumen'] as const
      : ['notificaciones', 'resumen', usuarioId] as const,
  },
  usuarios: resourceKeys('usuarios'),
  dashboard: {
    all: ['dashboard'] as const,
    totalTiposEquipo: () => ['dashboard', 'totalTiposEquipo'] as const,
    totalUnidades: () => ['dashboard', 'totalUnidades'] as const,
    totalPrestamos: () => ['dashboard', 'totalPrestamos'] as const,
    totalOrdenesCompra: () => ['dashboard', 'totalOrdenesCompra'] as const,
  },
}
