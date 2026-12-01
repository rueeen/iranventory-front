import { useEffect, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { obtenerResumenNotificaciones } from '../../api/notificaciones'
import { queryKeys } from '../../lib/queryKeys'
import { useAuth } from '../auth/AuthContext'

export function useResumenNotificaciones() {
  const { usuario, isAuthenticated } = useAuth()
  const usuarioId = usuario?.id
  const queryClient = useQueryClient()
  const anterior = useRef<{ usuarioId: number; noLeidas: number } | null>(null)
  const resumen = useQuery({
    queryKey: queryKeys.notificaciones.resumen(usuarioId),
    queryFn: obtenerResumenNotificaciones,
    enabled: isAuthenticated && usuarioId !== undefined,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    staleTime: 30_000,
  })
  const noLeidas = resumen.data?.no_leidas

  useEffect(() => {
    if (usuarioId === undefined) {
      anterior.current = null
      return
    }
    if (noLeidas === undefined) return
    if (anterior.current?.usuarioId === usuarioId && noLeidas > anterior.current.noLeidas) {
      void queryClient.invalidateQueries(
        { queryKey: queryKeys.notificaciones.listas(usuarioId) },
        { cancelRefetch: false },
      )
    }
    anterior.current = { usuarioId, noLeidas }
  }, [noLeidas, queryClient, usuarioId])

  return resumen
}
