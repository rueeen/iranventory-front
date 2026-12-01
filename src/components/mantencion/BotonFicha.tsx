import { descargarFichaMantencion } from '../../api/mantencion'
import { BotonDocumento } from '../documentos/BotonDocumento'

type BotonFichaProps = { unidadId: number; codigo?: string | null; className?: string }

export function BotonFicha({ unidadId, codigo, className }: BotonFichaProps) {
  return <BotonDocumento
    etiqueta="Ficha"
    descargar={formato => descargarFichaMantencion(unidadId, formato, codigo)}
    className={className}
  />
}
