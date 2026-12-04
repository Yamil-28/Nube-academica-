import CargandoDashboard from "@/componentes/dashboard/CargandoDashboard";
import { Suspense } from "react";
import { BookOpen, FolderKanban, UsersRound } from "lucide-react";

import { protegerRuta } from "@/lib/protegerRuta";
import { prisma } from "@/lib/prisma";
import { listarAsignaciones, listarPeriodos } from "@/lib/academico/repositorio";
import { nombrePeriodo } from "@/lib/academico/tipos";
import { ETIQUETA_ROL_EQUIPO } from "@/lib/equipos/tipos";
import FiltroPeriodo, { elegirPeriodo, type ConsultaPeriodo } from "@/componentes/academico/FiltroPeriodo";

import EstructuraDashboard from "@/componentes/dashboard/EstructuraDashboard";
import EncabezadoAcademico from "@/componentes/academico/EncabezadoAcademico";

import estilos from "@/componentes/academico/Academico.module.css";

/* ==========================================
   MIS ESTUDIANTES (DOCENTE)
   El documento no contempla inscripciones
   (Capítulo 1, límites). El docente conoce a sus
   estudiantes a través de los PROYECTOS que dirige
   en sus materias (Tabla 6, Módulo 5).
========================================== */

async function ContenidoMisEstudiantes({ searchParams }: { searchParams: ConsultaPeriodo }) {
  const usuario = await protegerRuta("DOCENTE");

  const [periodos, parametros] = await Promise.all([listarPeriodos(), searchParams]);
  const periodo = elegirPeriodo(periodos, parametros.periodo);
  const [asignaciones, proyectos] = await Promise.all([
    listarAsignaciones({ idDocente: usuario.id, idPeriodo: periodo?.id }),
    prisma.proyecto.findMany({
      where: {
        docenteId: usuario.id,
        ...(periodo ? { OR: [
          { idPeriodo: periodo.id },
          { idPeriodo: null, gestion: periodo.gestion, semestre: periodo.semestre === "II" ? 2 : 1 },
        ] } : {}),
      },
      select: {
        id: true, titulo: true, gestion: true, semestre: true, idPeriodo: true,
        materia: { select: { id: true, nombre: true } },
        creador: { select: { id: true, nombre: true, usuario: true, rol: true } },
        equipo: { select: { miembros: { select: {
          rolEquipo: true, usuario: { select: { id: true, nombre: true, usuario: true, rol: true } },
        } } } },
      },
      orderBy: { titulo: "asc" },
    }),
  ]);
  const materias = new Map([...asignaciones.map((a) => a.materia), ...proyectos.map((p) => p.materia)]
    .map((materia) => [materia.id, materia]));
  const filas = proyectos.flatMap((proyecto) => {
    const miembros = (proyecto.equipo?.miembros ?? [])
      .filter(({ usuario }) => usuario.rol === "ESTUDIANTE")
      .map(({ usuario, rolEquipo }) => ({ usuario, rol: ETIQUETA_ROL_EQUIPO[rolEquipo] }));
    if (proyecto.creador.rol === "ESTUDIANTE" && !miembros.some((m) => m.usuario.id === proyecto.creador.id)) {
      miembros.push({ usuario: proyecto.creador, rol: "Responsable del proyecto" });
    }
    const vinculado = periodos.find((p) => p.id === proyecto.idPeriodo);
    const etiquetaPeriodo = nombrePeriodo(vinculado ?? { gestion: proyecto.gestion, semestre: proyecto.semestre === 2 ? "II" : "I" });
    return miembros.map((miembro) => ({ ...miembro, proyecto, etiquetaPeriodo }));
  });
  const totalEstudiantes = new Set(filas.map((fila) => fila.usuario.id)).size;

  return (
    <EstructuraDashboard usuario={usuario.usuario} rol={usuario.rol}>
      <div className={estilos.contenedor}>
        <EncabezadoAcademico
          etiqueta="GESTIÓN ACADÉMICA"
          titulo="Mis estudiantes"
          descripcion="Estudiantes que desarrollan proyectos bajo tu dirección en tus materias."
          insignia={{
            texto: `${totalEstudiantes} estudiantes · ${periodo ? nombrePeriodo(periodo) : "Todos los periodos"}`,
            icono: UsersRound,
          }}
        />

        <FiltroPeriodo ruta="/docente/estudiantes" periodos={periodos} seleccionado={periodo?.id} todos />
        {materias.size === 0 ? (
          <section className={estilos.panel}>
            <p className={estilos.vacio}>
              No tienes materias asignadas ni proyectos a cargo para esta consulta.
            </p>
          </section>
        ) : (
          [...materias.values()].map((materia) => {
            const proyectosMateria = proyectos.filter((p) => p.materia.id === materia.id);
            const filasMateria = filas.filter((fila) => fila.proyecto.materia.id === materia.id);

            return (
              <section key={materia.id} className={estilos.panel}>
                <div className={estilos.panelCabecera}>
                  <div>
                    <h2>
                      <BookOpen size={17} style={{ verticalAlign: "-3px", marginRight: 6 }} />
                      {materia.nombre}
                    </h2>
                    <p>
                      {proyectosMateria.length === 1
                        ? "1 proyecto"
                        : `${proyectosMateria.length} proyectos`}{" "}
                      {periodo ? `en ${nombrePeriodo(periodo)}` : "en todos los periodos"}
                    </p>
                  </div>
                </div>

                {filasMateria.length === 0 ? (
                  <p className={estilos.vacio}>
                    Aún no hay estudiantes vinculados a proyectos de esta materia.
                  </p>
                ) : (
                  <div className={estilos.tablaContenedor}>
                    <table className={estilos.tabla}>
                      <thead>
                        <tr>
                          <th scope="col">Estudiante</th>
                          <th scope="col">Usuario</th>
                          <th scope="col">Proyecto</th>
                          <th scope="col">Periodo</th>
                          <th scope="col">Rol en el equipo</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filasMateria.map(({ proyecto, usuario, rol, etiquetaPeriodo }) => (
                            <tr key={`${proyecto.id}-${usuario.id}`}>
                              <td>{usuario.nombre}</td>
                              <td>@{usuario.usuario}</td>
                              <td>
                                <FolderKanban
                                  size={13}
                                  style={{ verticalAlign: "-2px", marginRight: 5, color: "#075aa5" }}
                                />
                                {proyecto.titulo}
                              </td>
                              <td>{etiquetaPeriodo}</td>
                              <td>{rol}</td>
                            </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            );
          })
        )}
      </div>
    </EstructuraDashboard>
  );
}

export default function PaginaMisEstudiantes({ searchParams }: { searchParams: ConsultaPeriodo }) {
  return (
    <Suspense fallback={<CargandoDashboard />}>
      <ContenidoMisEstudiantes searchParams={searchParams} />
    </Suspense>
  );
}
