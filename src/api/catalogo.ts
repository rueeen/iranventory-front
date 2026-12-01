import { client } from './client'
import { descargarBlob, leerErrorBlob } from '../lib/descargas'
import { fetchAllPages, obtenerListaDesdeRespuesta, esRespuestaPaginada, type ListResponse } from './pagination'
import type { ListParams } from '../types/api'
import type { Asignatura, Carrera, Categoria, ResumenImportacion, TipoEquipo, TipoEquipoInput, Ubicacion } from '../types/catalogo'

export { obtenerListaDesdeRespuesta, esRespuestaPaginada }

export type RespuestaListaCatalogo<T> = ListResponse<T>

async function obtenerResultadosCatalogo<T>(endpoint: string, params?: ListParams): Promise<T[]> {
  return fetchAllPages<T>(endpoint, params)
}

export function obtenerCategorias(params?: ListParams): Promise<Categoria[]> {
  return obtenerResultadosCatalogo<Categoria>('/api/categorias/', params)
}

export function obtenerCarreras(params?: ListParams): Promise<Carrera[]> {
  return obtenerResultadosCatalogo<Carrera>('/api/carreras/', params)
}

export function obtenerAsignaturas(params?: ListParams): Promise<Asignatura[]> {
  return obtenerResultadosCatalogo<Asignatura>('/api/asignaturas/', params)
}

export function obtenerUbicaciones(params?: ListParams): Promise<Ubicacion[]> {
  return obtenerResultadosCatalogo<Ubicacion>('/api/ubicaciones/', params)
}

export function obtenerTiposEquipo(params?: ListParams): Promise<TipoEquipo[]> {
  return obtenerResultadosCatalogo<TipoEquipo>('/api/tipos-equipo/', params)
}

export async function obtenerTipoEquipo(id: number): Promise<TipoEquipo> {
  const { data } = await client.get<TipoEquipo>(`/api/tipos-equipo/${id}/`)
  return data
}

export function buscarTiposEquipo(search: string): Promise<TipoEquipo[]> {
  return obtenerResultadosCatalogo<TipoEquipo>('/api/tipos-equipo/', { search })
}

export async function crearTipoEquipo(input: TipoEquipoInput): Promise<TipoEquipo> {
  const { data } = await client.post<TipoEquipo>('/api/tipos-equipo/', input)
  return data
}

export async function actualizarTipoEquipo(id: number, input: Omit<TipoEquipoInput, 'stock_granel'>): Promise<TipoEquipo> {
  const { data } = await client.put<TipoEquipo>(`/api/tipos-equipo/${id}/`, input)
  return data
}

export async function importarEstandar(archivo: File): Promise<ResumenImportacion> {
  const formData = new FormData()
  formData.append('archivo', archivo)

  const { data } = await client.post<ResumenImportacion>('/api/catalogo/importar-estandar/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  return data
}

export async function exportarInventarioOficial(filtros?: { ubicacion?: number; categoria?: number }): Promise<void> {
  try {
    const { data, headers } = await client.get<Blob>('/api/tipos-equipo/exportar-inventario/', {
      params: filtros,
      responseType: 'blob',
    })
    const fecha = new Date().toISOString().slice(0, 10)
    descargarBlob(data, headers['content-disposition'], `Inventario_Laboratorio_${fecha}.xlsx`)
  } catch (error) {
    const body = await leerErrorBlob(error)
    if (body?.detail) throw new Error(body.detail)
    throw error
  }
}

export const catalogoApi = {
  obtenerCategorias,
  obtenerCarreras,
  obtenerAsignaturas,
  obtenerUbicaciones,
  obtenerTiposEquipo,
  obtenerTipoEquipo,
  buscarTiposEquipo,
  crearTipoEquipo,
  actualizarTipoEquipo,
  importarEstandar,
  exportarInventarioOficial,
}
