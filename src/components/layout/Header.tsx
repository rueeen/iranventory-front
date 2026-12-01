import { CampanaNotificaciones } from '../../features/notificaciones/CampanaNotificaciones'
import { useAuth } from '../../features/auth/AuthContext'
import { clasesInacap } from '../../lib/theme'
import type { Usuario } from '../../types/auth'

function getUserDisplayName(usuario: Usuario | null): string {
  if (!usuario) {
    return 'Usuario'
  }

  const fullName = [usuario.first_name, usuario.last_name].filter(Boolean).join(' ').trim()

  return fullName || usuario.username
}

export function Header() {
  const { logout, usuario } = useAuth()

  return (
    <header className="border-b border-slate-200 bg-white px-6 py-4 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className={`text-sm font-semibold uppercase tracking-widest ${clasesInacap.textoMarca}`}>Inventario IRA</p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">Panel de trabajo</h2>
          <div className="mt-3 h-1 w-20 rounded-full bg-[#E30613]" />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex items-center gap-3">
            <CampanaNotificaciones />
            <div className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2">
              <p className="text-sm font-semibold text-slate-900">{getUserDisplayName(usuario)}</p>
              <p className="text-xs uppercase tracking-wider text-slate-500">Rol: {usuario?.rol}</p>
            </div>
          </div>

          <button
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${clasesInacap.botonSecundario}`}
            type="button"
            onClick={() => {
              void logout()
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </header>
  )
}
