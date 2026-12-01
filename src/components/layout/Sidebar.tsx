import { NavLink } from 'react-router-dom'

import { useAuth, tieneRol } from '../../features/auth/AuthContext'
import { useResumenNotificaciones } from '../../features/notificaciones/useResumenNotificaciones'
import { clasesInacap } from '../../lib/theme'
import type { Rol } from '../../types/auth'

type MenuItem = {
  label: string
  to: string
  roles: Rol[]
}

const menuItems: MenuItem[] = [
  {
    label: 'Dashboard',
    to: '/',
    roles: ['ALUMNO', 'DOCENTE', 'PANOLERO', 'DIRECTOR'],
  },
  {
    label: 'Inventario',
    to: '/inventario',
    roles: ['PANOLERO', 'DIRECTOR'],
  },
  {
    label: 'Kardex',
    to: '/kardex',
    roles: ['PANOLERO', 'DIRECTOR'],
  },
  {
    label: 'Mantención',
    to: '/mantencion',
    roles: ['PANOLERO', 'DIRECTOR'],
  },
  {
    label: 'Importar estándar',
    to: '/catalogo/importar-estandar',
    roles: ['PANOLERO', 'DIRECTOR'],
  },
  {
    label: 'Préstamos',
    to: '/prestamos',
    roles: ['ALUMNO', 'DOCENTE', 'PANOLERO', 'DIRECTOR'],
  },
  {
    label: 'Compras',
    to: '/compras',
    roles: ['PANOLERO', 'DIRECTOR'],
  },
  {
    label: 'Usuarios',
    to: '/usuarios',
    roles: ['DIRECTOR'],
  },
]

export function Sidebar() {
  const { usuario } = useAuth()
  const esStaff = tieneRol(usuario, ['PANOLERO', 'DIRECTOR'])
  const contadores = useResumenNotificaciones().data?.contadores
  const atrasados = contadores?.prestamos_atrasados ?? 0
  const vencidos = contadores?.mantenciones_vencidas ?? 0
  const porAtender = (contadores?.solicitudes_pendientes ?? 0) + (contadores?.por_preparar ?? 0)
  const stockBajo = contadores?.stock_bajo ?? 0
  const requierenRevision = contadores?.requieren_revision ?? 0
  const alertasInventario = stockBajo + requierenRevision
  const visibleItems = menuItems.filter((item) => usuario && item.roles.includes(usuario.rol))

  return (
    <aside className="flex w-full flex-col border-b border-slate-900 bg-[#111827] text-white md:min-h-screen md:w-64 md:border-b-0 md:border-r md:border-slate-900">
      <div className="border-b border-slate-800 px-6 py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-red-200">Sistema institucional</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Inventario IRA</h1>
        <div className="mt-4 h-1 w-16 rounded-full bg-[#E30613]" />
      </div>

      <nav className="flex gap-2 overflow-x-auto px-4 py-4 md:flex-1 md:flex-col md:overflow-visible">
        {visibleItems.map((item) => (
          <NavLink
            className={({ isActive }) =>
              [
                'whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium transition',
                isActive
                  ? `${clasesInacap.fondoMarca} text-white shadow-lg shadow-[#E30613]/25`
                  : 'text-slate-300 hover:bg-[#374151] hover:text-white',
              ].join(' ')
            }
            end={item.to === '/'}
            key={item.to}
            to={item.to}
          >
            {item.label}
            {item.to === '/mantencion' && vencidos > 0 ? (
              <span aria-label={`${vencidos} mantenciones vencidas`} className={`ml-2 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${clasesInacap.chipError}`}>{vencidos}</span>
            ) : null}
            {item.to === '/prestamos' && atrasados > 0 ? (
              <span aria-label={`${atrasados} préstamos atrasados`} className={`ml-2 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${clasesInacap.chipError}`}>
                {atrasados}
              </span>
            ) : null}
            {esStaff && item.to === '/prestamos' && porAtender > 0 ? (
              <span aria-label={`${porAtender} solicitudes por atender`} className={`ml-2 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${clasesInacap.chipAdvertencia}`}>
                {porAtender}
              </span>
            ) : null}
            {esStaff && item.to === '/inventario' && alertasInventario > 0 ? (
              <span aria-label={`${stockBajo} con stock bajo, ${requierenRevision} requieren revisión`} className={`ml-2 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${clasesInacap.chipAdvertencia}`}>
                {alertasInventario}
              </span>
            ) : null}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
