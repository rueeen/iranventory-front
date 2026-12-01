import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { catalogoApi } from '../api/catalogo'
import { exportarMovimientos, obtenerMovimientos } from '../api/kardex'
import { AsyncCombobox } from '../components/AsyncCombobox'
import { PrestamoDetalleModal } from '../components/PrestamoDetalleModal'
import { Chip, ErrorPanel, buttonClass, inputClass, primaryClass } from '../components/mantencion/Shared'
import { queryKeys } from '../lib/queryKeys'
import { formatearVariacionStock } from '../lib/stock'
import { clasesInacap } from '../lib/theme'
import type { TipoEquipo } from '../types/catalogo'
import type { FiltrosKardex, MovimientoStock, TipoMovimiento } from '../types/kardex'

const etiquetas: Record<TipoMovimiento, string> = {
  SALDO_INICIAL: 'Saldo inicial',
  ENTRADA_COMPRA: 'Entrada por compra',
  ALTA_MANUAL: 'Alta manual',
  IMPORTACION: 'Importación',
  RESERVA_PRESTAMO: 'Reserva de préstamo',
  LIBERACION_RESERVA: 'Liberación de reserva',
  ENTREGA_PRESTAMO: 'Entrega de préstamo',
  DEVOLUCION_PRESTAMO: 'Devolución de préstamo',
  PERDIDA_PRESTAMO: 'Pérdida en préstamo',
  ENVIO_MANTENCION: 'Envío a mantención',
  RETORNO_MANTENCION: 'Retorno de mantención',
  BAJA: 'Baja',
  AJUSTE: 'Ajuste',
}

const columnas = ['Fecha', 'Tipo de equipo', 'Unidad', 'Movimiento', 'Cantidad', 'Variación', 'Saldo disp.', 'Saldo total', 'Usuario', 'Referencia', 'Observación']
const celda = 'px-4 py-3'
const idEquipo = (equipo: TipoEquipo) => equipo.id
const nombreEquipo = (equipo: TipoEquipo) => equipo.nombre
const formatoFecha = new Intl.DateTimeFormat('es-CL', {
  day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

function formatearFechaMovimiento(fecha: string) {
  const date = new Date(fecha)
  if (Number.isNaN(date.getTime())) return fecha
  const partes = Object.fromEntries(formatoFecha.formatToParts(date).map(({ type, value }) => [type, value]))
  return `${partes.day}/${partes.month}/${partes.year} ${partes.hour}:${partes.minute}`
}

function enteroPositivo(valor: string | null) {
  const numero = Number(valor)
  return Number.isSafeInteger(numero) && numero > 0 ? numero : undefined
}

function estiloMovimiento(movimiento: MovimientoStock) {
  if (movimiento.tipo === 'AJUSTE') return clasesInacap.chipAdvertencia
  if (movimiento.variacion > 0) return clasesInacap.chipExito
  if (movimiento.variacion < 0) return clasesInacap.chipError
  return 'bg-slate-100 text-slate-700 ring-slate-300'
}

export function Kardex() {
  const [url, setUrl] = useSearchParams()
  const [equipoElegido, setEquipoElegido] = useState<TipoEquipo | null>(null)
  const [prestamoId, setPrestamoId] = useState<number | null>(null)
  const tipoEquipoId = enteroPositivo(url.get('tipo_equipo'))
  const page = enteroPositivo(url.get('page')) ?? 1
  const tipos = url.getAll('tipo').filter((tipo): tipo is TipoMovimiento => Object.hasOwn(etiquetas, tipo))
  const filtros: FiltrosKardex = {
    tipo_equipo: tipoEquipoId,
    unidad: enteroPositivo(url.get('unidad')),
    tipo: tipos,
    prestamo: enteroPositivo(url.get('prestamo')),
    orden_compra: enteroPositivo(url.get('orden_compra')),
    usuario: enteroPositivo(url.get('usuario')),
    desde: url.get('desde') || undefined,
    hasta: url.get('hasta') || undefined,
    search: url.get('search')?.trim() || undefined,
  }
  const equipo = useQuery({
    queryKey: queryKeys.tiposEquipo.detail(tipoEquipoId ?? 0),
    queryFn: () => catalogoApi.obtenerTipoEquipo(tipoEquipoId ?? 0),
    enabled: tipoEquipoId !== undefined,
  })
  const seleccionado = equipo.data ?? (equipoElegido?.id === tipoEquipoId ? equipoElegido : null)
  const movimientos = useQuery({
    queryKey: queryKeys.movimientosStock.list(filtros, page),
    queryFn: () => obtenerMovimientos(filtros, page),
  })
  const exportar = useMutation({ mutationFn: exportarMovimientos })

  function cambiarFiltro(clave: string, valores: string[], replace = false) {
    setUrl(actual => {
      const siguiente = new URLSearchParams(actual)
      siguiente.delete(clave)
      for (const valor of valores) if (valor) siguiente.append(clave, valor)
      if (clave !== 'page') siguiente.delete('page')
      return siguiente
    }, { replace })
  }

  return <section className="space-y-6">
    <div className={`space-y-4 rounded-3xl p-6 ${clasesInacap.superficie}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Kardex</h1>
        <button type="button" className={primaryClass} disabled={exportar.isPending} onClick={() => exportar.mutate(filtros)}>
          {exportar.isPending ? 'Generando…' : 'Exportar Excel'}
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_2fr]">
        <div className="space-y-1">
          <label htmlFor="kardex-tipo-equipo" className="block text-sm font-medium">Tipo de equipo</label>
          <AsyncCombobox<TipoEquipo>
            id="kardex-tipo-equipo"
            value={tipoEquipoId ?? null}
            selectedItem={seleccionado}
            fetchOptions={catalogoApi.buscarTiposEquipo}
            getOptionId={idEquipo}
            getOptionLabel={nombreEquipo}
            placeholder="Buscar tipo de equipo"
            onChange={(id, opcion) => {
              setEquipoElegido(opcion)
              cambiarFiltro('tipo_equipo', id === null ? [] : [String(id)])
            }}
          />
        </div>
        <label className="space-y-1 text-sm font-medium">Desde
          <input type="date" className={inputClass} value={filtros.desde ?? ''} onChange={event => cambiarFiltro('desde', [event.target.value])} />
        </label>
        <label className="space-y-1 text-sm font-medium">Hasta
          <input type="date" className={inputClass} value={filtros.hasta ?? ''} onChange={event => cambiarFiltro('hasta', [event.target.value])} />
        </label>
        <label className="space-y-1 text-sm font-medium">Búsqueda
          <input type="search" className={inputClass} value={url.get('search') ?? ''} onChange={event => cambiarFiltro('search', [event.target.value], true)} />
        </label>
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Tipo de movimiento</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(etiquetas).map(([tipo, etiqueta]) => (
            <button key={tipo} type="button" aria-pressed={tipos.some(valor => valor === tipo)}
              className={`${buttonClass} aria-pressed:ring-2 aria-pressed:ring-slate-700`}
              onClick={() => cambiarFiltro('tipo', tipos.some(valor => valor === tipo) ? tipos.filter(valor => valor !== tipo) : [...tipos, tipo])}>
              {etiqueta}
            </button>
          ))}
        </div>
      </fieldset>
      <ErrorPanel error={exportar.error} />
    </div>

    {tipoEquipoId !== undefined ? (
      <div className={`rounded-2xl p-5 ${clasesInacap.superficie}`}>
        <h2 className="font-semibold">{seleccionado?.nombre ?? `Tipo de equipo #${tipoEquipoId}`}</h2>
        {seleccionado ? (
          <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <div><dt className="inline text-slate-600">Stock total </dt><dd className="inline font-semibold">{seleccionado.stock_total}</dd></div>
            <div><dt className="inline text-slate-600">Stock disponible </dt><dd className="inline font-semibold">{seleccionado.stock_disponible}</dd></div>
          </dl>
        ) : equipo.isPending ? <p role="status" className="text-sm text-slate-500">Cargando stock actual…</p> : null}
        <ErrorPanel error={equipo.error} />
      </div>
    ) : null}

    <div className={`rounded-3xl p-5 ${clasesInacap.superficie}`}>
      <ErrorPanel error={movimientos.error} />
      {movimientos.isPending ? <p role="status">Cargando movimientos…</p> : null}
      {movimientos.data && movimientos.data.results.length === 0 ? <p className="text-slate-500">No hay movimientos para estos filtros.</p> : null}
      {movimientos.data?.results.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>{columnas.map(columna => <th scope="col" className={celda} key={columna}>{columna}</th>)}</tr>
            </thead>
            <tbody>{movimientos.data.results.map(movimiento => (
              <tr key={movimiento.id} className="border-t border-slate-200 align-top">
                <td className={`${celda} whitespace-nowrap`}>{formatearFechaMovimiento(movimiento.fecha)}</td>
                <td className={celda}>{movimiento.tipo_equipo_nombre}</td>
                <td className={celda}>{movimiento.unidad_codigo || '—'}</td>
                <td className={celda}><Chip text={movimiento.tipo_display || etiquetas[movimiento.tipo]} style={estiloMovimiento(movimiento)} /></td>
                <td className={celda}>{movimiento.cantidad}</td>
                <td className={`${celda} tabular-nums`}>{formatearVariacionStock(movimiento.variacion)}</td>
                <td className={celda}>{movimiento.saldo_disponible ?? '—'}</td>
                <td className={celda}>{movimiento.saldo_total ?? '—'}</td>
                <td className={celda}>{movimiento.usuario_nombre || '—'}</td>
                <td className={`${celda} whitespace-nowrap`}>
                  {movimiento.prestamo != null ? (
                    <button className="font-medium underline" type="button" onClick={() => setPrestamoId(movimiento.prestamo)}>
                      Préstamo #{String(movimiento.prestamo_numero ?? movimiento.prestamo).replace(/^#/, '').padStart(6, '0')}
                    </button>
                  ) : movimiento.orden_compra != null ? (
                    <Link className="font-medium underline" to={{ pathname: '/compras', search: new URLSearchParams({ search: String(movimiento.orden_compra_numero || movimiento.orden_compra) }).toString() }}>
                      OC {movimiento.orden_compra_numero || movimiento.orden_compra}
                    </Link>
                  ) : movimiento.registro_mantencion != null ? `Mantención #${movimiento.registro_mantencion}` : '—'}
                </td>
                <td className={celda}>{movimiento.observacion || '—'}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : null}
      {movimientos.data ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm">
          <p>Página {page} · {movimientos.data.count} resultados</p>
          <div className="flex gap-2">
            <button type="button" className={buttonClass} disabled={!movimientos.data.previous || movimientos.isFetching} onClick={() => cambiarFiltro('page', [String(page - 1)])}>Anterior</button>
            <button type="button" className={buttonClass} disabled={!movimientos.data.next || movimientos.isFetching} onClick={() => cambiarFiltro('page', [String(page + 1)])}>Siguiente</button>
          </div>
        </div>
      ) : null}
    </div>

    {prestamoId !== null ? (
      <PrestamoDetalleModal prestamoId={prestamoId} puedeGestionar={false}
        accionPendiente={null} accionError={null} onClose={() => setPrestamoId(null)}
        onAccion={() => {}} onRegistrarDevolucion={() => {}} />
    ) : null}
  </section>
}
