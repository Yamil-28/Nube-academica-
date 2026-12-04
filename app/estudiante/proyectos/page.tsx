import TituloSeccion from "@/componentes/dashboard/TituloSeccion";
import CargandoDashboard from "@/componentes/dashboard/CargandoDashboard";
import FiltrosListado, { coincide, parametro, type ParametrosListado } from "@/componentes/dashboard/FiltrosListado";
import { Suspense } from "react";
import { FolderKanban } from "lucide-react";

import EstructuraDashboard from "@/componentes/dashboard/EstructuraDashboard";
import { protegerRuta } from "@/lib/protegerRuta";
import { listarProyectosDeUsuario } from "@/lib/proyectos/servicio";
import { listarMaterias } from "@/lib/academico/repositorio";
import { ESTADOS_PROYECTO, ETIQUETA_ESTADO } from "@/lib/proyectos/tipos";

import estilos from "./page.module.css";

async function ContenidoProyectos({
  parametros,
}: {
  parametros: Promise<ParametrosListado>;
}) {
  const usuario = await protegerRuta("ESTUDIANTE");
  const filtros = await parametros;

  const [proyectos, materias] = await Promise.all([
    listarProyectosDeUsuario(usuario.id),
    listarMaterias(),
  ]);

  const nombreMateria = new Map(materias.map((m) => [m.id, m.nombre]));
  const materiaIds = [...new Set(proyectos.map((p) => p.materiaId))];
  const q = parametro(filtros, "q");
  const estado = parametro(filtros, "estado");
  const materia = parametro(filtros, "materia");
  const visibles = proyectos.filter((p) =>
    (!estado || p.estado === estado) &&
    (!materia || String(p.materiaId) === materia) &&
    coincide(q, p.titulo, nombreMateria.get(p.materiaId), p.gestion)
  );

  return (
    <EstructuraDashboard usuario={usuario.usuario} rol={usuario.rol}>
      <div className={estilos.contenedor}>
        <section className={estilos.encabezado}>
          <div>
            <TituloSeccion titulo="Mis proyectos" />
            <p>Consulta y gestiona los proyectos en los que participas.</p>
          </div>

        </section>

        {parametro(filtros, "creado") === "1" && (
          <p className={estilos.aviso}>Proyecto registrado correctamente.</p>
        )}

        <FiltrosListado ruta="/estudiante/proyectos" filtros={filtros} etiqueta="Buscar proyecto, materia o gestión" selectores={[
          { nombre: "estado", todos: "Todos los estados", opciones: ESTADOS_PROYECTO.map((valor) => ({ valor, etiqueta: ETIQUETA_ESTADO[valor] })) },
          { nombre: "materia", todos: "Todas las materias", opciones: materiaIds.map((id) => ({ valor: String(id), etiqueta: nombreMateria.get(id) ?? "Materia sin nombre" })) },
        ]} />

        <section className={estilos.panel}>
          {visibles.length === 0 ? (
            <div className={estilos.vacio}>
              <FolderKanban size={35} />
              <h3>{proyectos.length ? "No hay proyectos que coincidan con los filtros" : "Aún no participas en proyectos"}</h3>
            </div>
          ) : (
            <div className={estilos.contenedorTabla}>
              <table className={estilos.tabla}>
                <thead>
                  <tr>
                    <th>Título</th>
                    <th>Materia</th>
                    <th>Gestión</th>
                    <th>Estado</th>
                    <th>Inicio</th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.map((p) => (
                    <tr key={p.id}>
                      <td>{p.titulo}</td>
                      <td>{nombreMateria.get(p.materiaId) ?? "—"}</td>
                      <td>{p.gestion}-{p.semestre}</td>
                      <td>
                        <span className={estilos.estado}>
                          {ETIQUETA_ESTADO[p.estado]}
                        </span>
                      </td>
                      <td>{p.fechaInicio.toLocaleDateString("es-BO")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </EstructuraDashboard>
  );
}

export default function PaginaMisProyectos({
  searchParams,
}: {
  searchParams: Promise<ParametrosListado>;
}) {
  return (
    <Suspense fallback={<CargandoDashboard />}>
      <ContenidoProyectos parametros={searchParams} />
    </Suspense>
  );
}
