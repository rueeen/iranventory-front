import { useEffect, useId, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import { marcarLeida, marcarTodasLeidas, obtenerNotificaciones } from '../../api/notificaciones'
import { queryKeys } from '../../lib/queryKeys'
import { clasesInacap } from '../../lib/theme'
import { extractApiErrorMessage } from '../../types/api'
import type { Notificacion } from '../../types/notificaciones'
import { useAuth } from '../auth/AuthContext'
import { useResumenNotificaciones } from './useResumenNotificaciones'

const limite = 15
const fechaRelativa = new Intl.RelativeTimeFormat('es', { numeric: 'auto', style: 'short' })

function formatearFechaRelativa(fecha: string): string {
  const segundos = Math.trunc((new Date(fecha).getTime() - Date.now()) / 1000)
  if (!Number.isFinite(segundos)) return fecha
  if (Math.abs(segundos) < 60) return 'ahora'
  if (Math.abs(segundos) < 3600) return fechaRelativa.format(Math.trunc(segundos / 60), 'minute')
  if (Math.abs(segundos) < 86400) return fechaRelativa.format(Math.trunc(segundos / 3600), 'hour')
  return fechaRelativa.format(Math.trunc(segundos / 86400), 'day')
}

async function obtenerRecientes() {
  const items: Notificacion[] = []
  let page = 1
  while (items.length < limite) {
    const { results, next } = await obtenerNotificaciones({ page })
    items.push(...results)
    if (!next || !results.length) break
    page += 1
  }
  return items.slice(0, limite)
}

export function CampanaNotificaciones() {
  const { usuario } = useAuth()
  const resumen = useResumenNotificaciones()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const panelId = useId()
  const tituloId = useId()
  const contenedor = useRef<HTMLDivElement>(null)
  const boton = useRef<HTMLButtonElement>(null)
  const [ubicacionAbierta, setUbicacionAbierta] = useState<string | null>(null)
  const abierto = ubicacionAbierta === location.key
  const noLeidas = resumen.data?.no_leidas ?? 0
  const recientes = useQuery({
    queryKey: queryKeys.notificaciones.lista({ page: 1 }, usuario?.id),
    queryFn: obtenerRecientes,
    enabled: abierto && usuario != null,
    staleTime: 30_000,
  })
  const marcar = useMutation({
    mutationFn: marcarLeida,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.notificaciones.all }),
  })
  const marcarTodas = useMutation({
    mutationFn: marcarTodasLeidas,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.notificaciones.all }),
  })
  const error = marcarTodas.error ?? marcar.error ?? recientes.error

  useEffect(() => { setUbicacionAbierta(null) }, [location.key])

  useEffect(() => {
    if (!abierto) return
    function cerrarFuera(event: PointerEvent) {
      if (event.target instanceof Node && !contenedor.current?.contains(event.target)) setUbicacionAbierta(null)
    }
    function cerrarConEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setUbicacionAbierta(null)
        boton.current?.focus()
      }
    }
    document.addEventListener('pointerdown', cerrarFuera)
    document.addEventListener('keydown', cerrarConEscape)
    return () => {
      document.removeEventListener('pointerdown', cerrarFuera)
      document.removeEventListener('keydown', cerrarConEscape)
    }
  }, [abierto])

  function abrirNotificacion(notificacion: Notificacion) {
    if (!notificacion.leida) marcar.mutate(notificacion.id)
    setUbicacionAbierta(null)
    boton.current?.focus()
    if (notificacion.url?.startsWith('/') && !/^\/[\/\\]/.test(notificacion.url)) navigate(notificacion.url)
  }

  return (
    <div ref={contenedor}>
      <button
        ref={boton}
        type="button"
        className={`relative inline-flex h-10 w-10 items-center justify-center rounded-xl ${clasesInacap.botonSecundario}`}
        aria-label="Notificaciones"
        title={noLeidas > 0 ? `${noLeidas} sin leer` : undefined}
        aria-expanded={abierto}
        aria-controls={abierto ? panelId : undefined}
        onClick={() => setUbicacionAbierta(abierto ? null : location.key)}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
        </svg>
        {noLeidas > 0 ? (
          <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-xs font-semibold text-white">
            {noLeidas > 9 ? '9+' : noLeidas}
          </span>
        ) : null}
      </button>

      {abierto ? (
        <section id={panelId} aria-labelledby={tituloId} className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:inset-x-auto sm:right-0 sm:w-[360px] sm:max-w-[calc(100vw-3rem)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
            <h3 id={tituloId} className="font-semibold">Notificaciones</h3>
            <button type="button" className="text-xs font-semibold text-red-700 disabled:text-slate-400"
              disabled={noLeidas === 0 || marcarTodas.isPending} onClick={() => marcarTodas.mutate()}>
              Marcar todas como leídas
            </button>
          </div>
          {error ? <p role="alert" className="px-4 py-3 text-sm text-red-700">{extractApiErrorMessage(error)}</p> : null}
          {recientes.isPending ? <p role="status" className="px-4 py-3 text-sm text-slate-500">Cargando notificaciones…</p> : null}
          {recientes.data?.length === 0 ? <p className="px-4 py-3 text-sm text-slate-500">No tienes notificaciones.</p> : null}
          {recientes.data?.length ? (
            <ul className="max-h-[min(60vh,32rem)] divide-y divide-slate-100 overflow-y-auto">
              {recientes.data.map(notificacion => (
                <li key={notificacion.id}>
                  <button type="button" onClick={() => abrirNotificacion(notificacion)}
                    className="flex w-full items-start gap-2 px-4 py-3 text-left hover:bg-slate-50 focus-visible:bg-slate-50">
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notificacion.leida ? 'bg-transparent' : 'bg-red-600'}`} aria-hidden="true" />
                    <span className="min-w-0">
                      {!notificacion.leida ? <span className="sr-only">No leída. </span> : null}
                      <span className={`block text-sm ${notificacion.leida ? 'font-medium' : 'font-bold'}`}>{notificacion.titulo}</span>
                      <span className="line-clamp-2 text-sm text-slate-600">{notificacion.mensaje}</span>
                      <time className="mt-1 block text-xs text-slate-500" dateTime={notificacion.fecha}>{formatearFechaRelativa(notificacion.fecha)}</time>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}
