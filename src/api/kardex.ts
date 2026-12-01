import { descargarBlob, leerErrorBlob } from '../lib/descargas'
import type { Paginated } from '../types/api'
import type { FiltrosKardex, MovimientoStock } from '../types/kardex'
import { client } from './client'

const rutaMovimientos = '/api/movimientos-stock/'

function parametrosMovimientos({ tipo = [], ...filtros }: FiltrosKardex, page?: number) {
  const params = new URLSearchParams()
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor !== undefined && valor !== '') params.set(clave, String(valor))
  }
  for (const movimiento of tipo) params.append('tipo', movimiento)
  if (page !== undefined) params.set('page', String(page))
  return params
}

export async function obtenerMovimientos(filtros: FiltrosKardex, page: number): Promise<Paginated<MovimientoStock>> {
  const { data } = await client.get<Paginated<MovimientoStock>>(rutaMovimientos, {
    params: parametrosMovimientos(filtros, page),
  })
  return data
}

export async function exportarMovimientos(filtros: FiltrosKardex): Promise<void> {
  try {
    const { data, headers } = await client.get<Blob>(rutaMovimientos + 'exportar/', {
      params: parametrosMovimientos(filtros),
      responseType: 'blob',
    })
    descargarBlob(data, headers['content-disposition'], 'Kardex.xlsx')
  } catch (error) {
    const body = await leerErrorBlob(error)
    if (body?.detail) throw new Error(body.detail)
    throw error
  }
}

export async function ajustarStock(tipoId: number, input: { stock_nuevo: number; motivo: string }): Promise<void> {
  await client.post(`/api/tipos-equipo/${tipoId}/ajustar-stock/`, input)
}
