import { prestamosApi } from '../../api/prestamos'
import { BotonDocumento } from './BotonDocumento'

export function BotonSolicitudEfc({ prestamoId, className }: { prestamoId: number; className?: string }) {
  return <BotonDocumento
    etiqueta="Solicitud EFC"
    descargar={formato => prestamosApi.descargarSolicitudEfc(prestamoId, formato)}
    className={className}
  />
}
