import CargandoDashboard from "@/componentes/dashboard/CargandoDashboard";

import { Suspense } from "react";
import { BookOpen, CalendarCheck, History } from "lucide-react";

import { protegerRuta } from "@/lib/protegerRuta";
import { listarAsignaciones, listarPeriodos } from "@/lib/academico/repositorio";
import { nombrePeriodo } from "@/lib/academico/tipos";

import EstructuraDashboard from "@/componentes/dashboard/EstructuraDashboard";
import EncabezadoAcademico from "@/componentes/academico/EncabezadoAcademico";
import FiltroPeriodo, { elegirPeriodo, type ConsultaPeriodo } from "@/componentes/academico/FiltroPeriodo";

import estilos from "@/componentes/academico/Academico.module.css";

async function ContenidoMisMaterias({ searchParams }: { searchParams: ConsultaPeriodo }) {
  // El docente solo consulta las materias que tiene asignadas (Tabla 6)
  const usuario = await protegerRuta("DOCENTE");

  const [periodos, asignaciones, parametros] = await Promise.all([
    listarPeriodos(),
    listarAsignaciones({ idDocente: usuario.id }),
    searchParams,
  ]);

  const vigente = periodos.find((p) => p.vigente);
  const periodoElegido = elegirPeriodo(periodos, parametros.periodo);
  const periodoPrincipal = periodoElegido ?? vigente;
  const actuales = asignaciones.filter((a) => a.periodo.id === periodoPrincipal?.id);
  const anteriores = asignaciones.filter((a) => a.periodo.id !== vigente?.id);

  return (
    <EstructuraDashboard usuario={usuario.usuario} rol={usuario.rol}>
      <div className={estilos.contenedor}>
        <EncabezadoAcademico
          etiqueta="GESTIÓN ACADÉMICA"
          titulo="Mis materias"
          descripcion="Materias que tienes asignadas por la Carrera en cada periodo académico."
          insignia={{
            texto: vigente ? `Periodo ${nombrePeriodo(vigente)}` : "Sin periodo vigente",
            icono: CalendarCheck,
          }}
        />

        <FiltroPeriodo ruta="/docente/materias" periodos={periodos} seleccionado={periodoElegido?.id} todos />

        {/* PERIODO VIGENTE */}
        <section className={estilos.panel}>
          <div className={estilos.panelCabecera}>
            <div>
              <h2>{periodoElegido ? nombrePeriodo(periodoElegido) : "Periodo vigente"}</h2>
              <p>
                {actuales.length === 1
                  ? "1 materia asignada"
                  : `${actuales.length} materias asignadas`}
              </p>
            </div>
          </div>

          <div className={estilos.panelCuerpo}>
            {actuales.length === 0 ? (
              <p className={estilos.vacio}>
                {periodoPrincipal ? `No tienes materias asignadas en ${nombrePeriodo(periodoPrincipal)}.` : "No hay un periodo vigente."}
                {!periodoElegido && anteriores.length > 0 && " Puedes consultar tus asignaciones de otros periodos más abajo."}
              </p>
            ) : (
              <div className={estilos.tarjetas}>
                {actuales.map((asignacion) => (
                  <article key={asignacion.id} className={estilos.tarjeta}>
                    <div className={estilos.tarjetaSuperior}>
                      <span className={estilos.tarjetaIcono}>
                        <BookOpen size={20} />
                      </span>
                      {asignacion.materia.codigo && <span className={estilos.codigo}>{asignacion.materia.codigo}</span>}
                    </div>

                    <h3>{asignacion.materia.nombre}</h3>
                    <p>
                      {asignacion.materia.nivel}.° semestre de la carrera
                      {asignacion.materia.descripcion ? ` · ${asignacion.materia.descripcion}` : ""}
                    </p>

                    <div className={estilos.tarjetaPie}>
                      <CalendarCheck size={14} />
                      <span>
                        Periodo <strong>{nombrePeriodo(asignacion.periodo)}</strong>
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* HISTORIAL */}
        {!periodoElegido && <section className={estilos.panel}>
          <div className={estilos.panelCabecera}>
            <div>
              <h2>Otros periodos</h2>
              <p>Materias asignadas en periodos distintos al vigente</p>
            </div>
            <History size={20} color="#075aa5" />
          </div>

          {anteriores.length === 0 ? (
            <p className={estilos.vacio}>No hay registros de periodos anteriores.</p>
          ) : (
            <div className={estilos.tablaContenedor}>
              <table className={estilos.tabla}>
                <thead>
                  <tr>
                    <th scope="col">Periodo</th>
                    <th scope="col">Código</th>
                    <th scope="col">Materia</th>
                    <th scope="col">Semestre</th>
                  </tr>
                </thead>
                <tbody>
                  {anteriores.map((asignacion) => (
                    <tr key={asignacion.id}>
                      <td>{nombrePeriodo(asignacion.periodo)}</td>
                      <td className={estilos.codigo}>{asignacion.materia.codigo ?? "—"}</td>
                      <td>{asignacion.materia.nombre}</td>
                      <td>{asignacion.materia.nivel}.°</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>}
      </div>
    </EstructuraDashboard>
  );
}

export default function PaginaMisMaterias({ searchParams }: { searchParams: ConsultaPeriodo }) {
  return (
    <Suspense fallback={<CargandoDashboard />}>
      <ContenidoMisMaterias searchParams={searchParams} />
    </Suspense>
  );
}
