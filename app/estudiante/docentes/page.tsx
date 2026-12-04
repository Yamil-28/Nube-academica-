import FiltroPeriodo, { elegirPeriodo, type ConsultaPeriodo } from "@/componentes/academico/FiltroPeriodo";
import CargandoDashboard from "@/componentes/dashboard/CargandoDashboard";

import { Suspense } from "react";
import { CalendarCheck, GraduationCap } from "lucide-react";

import { protegerRuta } from "@/lib/protegerRuta";
import {
  listarAsignaciones,
  listarDocentes,
  listarPeriodos,
} from "@/lib/academico/repositorio";
import { nombrePeriodo } from "@/lib/academico/tipos";

import EstructuraDashboard from "@/componentes/dashboard/EstructuraDashboard";
import EncabezadoAcademico from "@/componentes/academico/EncabezadoAcademico";

import estilos from "@/componentes/academico/Academico.module.css";

async function ContenidoDocentesEstudiante({ searchParams }: { searchParams: ConsultaPeriodo }) {
  const usuario = await protegerRuta("ESTUDIANTE");

  const [docentes, periodos, parametros] = await Promise.all([
    listarDocentes(true),
    listarPeriodos(),
    searchParams,
  ]);

  const periodo = elegirPeriodo(periodos, parametros.periodo) ?? periodos.find((p) => p.vigente) ?? periodos[0];
  const asignaciones = periodo ? await listarAsignaciones({ idPeriodo: periodo.id }) : [];

  return (
    <EstructuraDashboard usuario={usuario.usuario} rol={usuario.rol}>
      <div className={estilos.contenedor}>
        <EncabezadoAcademico
          etiqueta="GESTIÓN ACADÉMICA"
          titulo="Docentes de la Carrera"
          descripcion="Docentes de Ingeniería de Sistemas y las materias que dictan en el periodo seleccionado."
          insignia={{
            texto: periodo ? `Periodo ${nombrePeriodo(periodo)}` : "Sin periodos",
            icono: CalendarCheck,
          }}
        />
        <FiltroPeriodo ruta="/estudiante/docentes" periodos={periodos} seleccionado={periodo?.id} />

        <section className={estilos.panel}>
          <div className={estilos.panelCuerpo}>
            {docentes.length === 0 ? (
              <p className={estilos.vacio}>Aún no hay docentes registrados.</p>
            ) : (
              <div className={estilos.tarjetas}>
                {docentes.map((docente) => {
                  const materias = asignaciones
                    .filter((a) => a.docente.id === docente.id)
                    .map((a) => a.materia);

                  return (
                    <article key={docente.id} className={estilos.tarjeta}>
                      <div className={estilos.tarjetaSuperior}>
                        <span className={estilos.tarjetaIcono}>
                          <GraduationCap size={20} />
                        </span>
                      </div>

                      <h3>{docente.nombre}</h3>

                      {materias.length === 0 ? (
                        <p>Sin materias en este periodo.</p>
                      ) : (
                        <p>
                          {materias.map((materia) => (
                            <span key={materia.id} className={estilos.secundario}>
                              {materia.codigo && (
                                <>
                                  <span className={estilos.codigo}>{materia.codigo}</span>{" "}
                                </>
                              )}
                              {materia.nombre}
                            </span>
                          ))}
                        </p>
                      )}

                      <div className={estilos.tarjetaPie}>
                        <span>
                          <strong>{materias.length}</strong>{" "}
                          {materias.length === 1 ? "materia" : "materias"} en{" "}
                          {periodo ? nombrePeriodo(periodo) : "el periodo"}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </EstructuraDashboard>
  );
}

export default function PaginaDocentesEstudiante({ searchParams }: { searchParams: ConsultaPeriodo }) {
  return (
    <Suspense fallback={<CargandoDashboard />}>
      <ContenidoDocentesEstudiante searchParams={searchParams} />
    </Suspense>
  );
}
