import FiltroPeriodo, { elegirPeriodo, type ConsultaPeriodo } from "@/componentes/academico/FiltroPeriodo";
import CargandoDashboard from "@/componentes/dashboard/CargandoDashboard";

import { Suspense } from "react";
import { BookOpen, CalendarCheck, GraduationCap } from "lucide-react";

import { protegerRuta } from "@/lib/protegerRuta";
import {
  listarAsignaciones,
  listarMaterias,
  listarPeriodos,
} from "@/lib/academico/repositorio";
import { nombrePeriodo } from "@/lib/academico/tipos";

import EstructuraDashboard from "@/componentes/dashboard/EstructuraDashboard";
import EncabezadoAcademico from "@/componentes/academico/EncabezadoAcademico";

import estilos from "@/componentes/academico/Academico.module.css";

async function ContenidoMateriasEstudiante({ searchParams }: { searchParams: ConsultaPeriodo }) {
  // El estudiante consulta materias y docentes (Tabla 6)
  const usuario = await protegerRuta("ESTUDIANTE");

  const [materias, periodos, parametros] = await Promise.all([
    listarMaterias({ soloActivas: true }),
    listarPeriodos(),
    searchParams,
  ]);

  const periodo = elegirPeriodo(periodos, parametros.periodo) ?? periodos.find((p) => p.vigente) ?? periodos[0];
  const asignaciones = periodo ? await listarAsignaciones({ idPeriodo: periodo.id }) : [];

  // Agrupar por semestre de la carrera
  const porNivel = new Map<number, typeof materias>();
  for (const materia of materias) {
    const lista = porNivel.get(materia.nivel) ?? [];
    lista.push(materia);
    porNivel.set(materia.nivel, lista);
  }

  return (
    <EstructuraDashboard usuario={usuario.usuario} rol={usuario.rol}>
      <div className={estilos.contenedor}>
        <EncabezadoAcademico
          etiqueta="GESTIÓN ACADÉMICA"
          titulo="Materias de la Carrera"
          descripcion="Asignaturas de Ingeniería de Sistemas y sus docentes en el periodo seleccionado."
          insignia={{
            texto: periodo ? `Periodo ${nombrePeriodo(periodo)}` : "Sin periodos",
            icono: CalendarCheck,
          }}
        />
        <FiltroPeriodo ruta="/estudiante/materias" periodos={periodos} seleccionado={periodo?.id} />

        {materias.length === 0 ? (
          <section className={estilos.panel}>
            <p className={estilos.vacio}>Aún no hay materias registradas.</p>
          </section>
        ) : (
          [...porNivel.entries()].map(([nivel, lista]) => (
            <section key={nivel} className={estilos.panel}>
              <div className={estilos.panelCabecera}>
                <div>
                  <h2>{nivel}.° semestre</h2>
                  <p>
                    {lista.length === 1 ? "1 materia" : `${lista.length} materias`}
                  </p>
                </div>
              </div>

              <div className={estilos.panelCuerpo}>
                <div className={estilos.tarjetas}>
                  {lista.map((materia) => {
                    const docentes = asignaciones
                      .filter((a) => a.materia.id === materia.id)
                      .map((a) => a.docente.nombre);

                    return (
                      <article key={materia.id} className={estilos.tarjeta}>
                        <div className={estilos.tarjetaSuperior}>
                          <span className={estilos.tarjetaIcono}>
                            <BookOpen size={20} />
                          </span>
                          {materia.codigo && <span className={estilos.codigo}>{materia.codigo}</span>}
                        </div>

                        <h3>{materia.nombre}</h3>
                        {materia.descripcion && <p>{materia.descripcion}</p>}

                        <div className={estilos.tarjetaPie}>
                          <GraduationCap size={14} />
                          <span>
                            {docentes.length > 0 ? (
                              <strong>{docentes.join(", ")}</strong>
                            ) : (
                              "Docente por asignar"
                            )}
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>
          ))
        )}
      </div>
    </EstructuraDashboard>
  );
}

export default function PaginaMateriasEstudiante({ searchParams }: { searchParams: ConsultaPeriodo }) {
  return (
    <Suspense fallback={<CargandoDashboard />}>
      <ContenidoMateriasEstudiante searchParams={searchParams} />
    </Suspense>
  );
}
