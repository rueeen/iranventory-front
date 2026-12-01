import type { QueryClient } from '@tanstack/react-query'
import { queryKeys } from './queryKeys'

export async function invalidarStock(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.tiposEquipo.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.unidades.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.movimientosStock.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.notificaciones.resumen() }),
  ])
}

export function formatearVariacionStock(variacion: number): string {
  if (variacion === 0) return '0'
  return variacion > 0 ? `+${variacion}` : `−${Math.abs(variacion)}`
}
