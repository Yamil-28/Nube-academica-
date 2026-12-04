import { nombrePeriodo, type PeriodoAcademico } from "@/lib/academico/tipos";
import estilos from "./Academico.module.css";

export type ConsultaPeriodo = Promise<{ periodo?: string | string[] }>;

export function elegirPeriodo(periodos: PeriodoAcademico[], valor?: string | string[]) {
  return typeof valor === "string" ? periodos.find((periodo) => String(periodo.id) === valor) : undefined;
}

export default function FiltroPeriodo({ ruta, periodos, seleccionado, todos }: {
  ruta: string;
  periodos: PeriodoAcademico[];
  seleccionado?: number;
  todos?: boolean;
}) {
  if (periodos.length === 0) return null;
  return (
    <form method="get" action={ruta} className={estilos.filtrosLinea}>
      <div className={estilos.campo}>
        <label htmlFor="consulta-periodo">Periodo académico</label>
        <select id="consulta-periodo" name="periodo" defaultValue={seleccionado ?? ""}>
          {todos && <option value="">Todos los periodos</option>}
          {periodos.map((periodo) => (
            <option key={periodo.id} value={periodo.id}>
              {nombrePeriodo(periodo)}{periodo.vigente ? " (vigente)" : ""}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className={`${estilos.boton} ${estilos.botonSecundario}`}>Ver</button>
    </form>
  );
}
