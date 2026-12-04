
"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { obtenerCatalogo } from "@/lib/informes/catalogo";
import { encontrarSubmenu } from "@/lib/menusDashboard";
import type { RolUsuario } from "@/lib/sesion";
import {
  ArrowLeft,
  House,
  ChevronRight,
} from "lucide-react";

import estilos from "./NavegacionInterna.module.css";

const ETIQUETAS: Record<string, string> = {
  perfil: "Mi perfil",
  configuracion: "Configuración",
  editar: "Editar usuario",
  historial: "Historial de reportes",
  usuarios: "Reporte de usuarios",
  compartidos: "Espacios compartidos",
};

const DESTINOS_VOLVER: Record<string, string> = {
  "/administrador/permisos": "/administrador/usuarios",
  "/administrador/usuarios/nuevo": "/administrador/usuarios",
  "/estudiante/proyectos/nuevo": "/estudiante/proyectos",
  "/estudiante/equipos/nuevo": "/estudiante/equipos",
};

export default function NavegacionInterna({ rol }: { rol: RolUsuario }) {
  const ruta = usePathname();
  const parametros = useSearchParams();
  const segmentos = ruta.split("/").filter(Boolean);
  const rutaInicio = "/" + rol.toLowerCase();
  if (segmentos.length < 2) return null;

  const coincidencia = encontrarSubmenu(rol, ruta);
  const exacta = coincidencia?.submenu.ruta === ruta;
  const segmento = segmentos[segmentos.length - 1];
  const gestion = ruta === "/administrador/gestion";
  const modo = gestion ? parametros.get("modo") : null;
  const tituloGestion = modo === "proyecto" ? "Crear proyecto" : modo === "integrante" ? "Añadir integrante" : "Crear equipo";
  const padreGestion = modo === "proyecto"
    ? { titulo: "Todos los proyectos", ruta: "/administrador/proyectos" }
    : modo === "integrante"
      ? { titulo: "Integrantes", ruta: "/administrador/integrantes" }
      : { titulo: "Todos los equipos", ruta: "/administrador/equipos" };
  const titulo = gestion ? tituloGestion : exacta
    ? coincidencia.submenu.nombre
    : (segmentos[1] === "reportes" && obtenerCatalogo(rol).find((reporte) => reporte.id === segmento)?.titulo)
      || ETIQUETAS[segmento]
      || segmento.replaceAll("-", " ").replace(/^./, (letra) => letra.toUpperCase());
  const nombreSeccion = (gestion ? modo === "proyecto" ? "Proyectos académicos" : "Equipos de trabajo" : coincidencia?.menu.nombre)
    ?? (segmento === "compartidos" ? "Nube académica" : undefined);
  const rutaPadre = exacta ? undefined : coincidencia?.submenu.ruta;
  const rutaVolver = gestion ? padreGestion.ruta : DESTINOS_VOLVER[ruta] ?? rutaPadre ?? rutaInicio;

  return (
    <nav className={estilos.dashboardNavegacionInterna} aria-label="Navegación de la página">
      <div className={estilos.dashboardMigas}>
        <Link href={rutaInicio}>
          <House size={16} />
          Inicio
        </Link>

        {nombreSeccion && (
          <>
            <ChevronRight size={15} />
            <span>{nombreSeccion}</span>
          </>
        )}

        {gestion && (
          <>
            <ChevronRight size={15} />
            <Link href={padreGestion.ruta}>{padreGestion.titulo}</Link>
          </>
        )}

        <ChevronRight size={15} />
        <strong aria-current="page">{titulo}</strong>
      </div>

      <div className={estilos.dashboardAccionesNavegacion}>
        <Link
          href={rutaVolver}
          className={estilos.dashboardBotonVolver}
        >
          <ArrowLeft size={17} />
          Volver
        </Link>

        <Link
          href={rutaInicio}
          className={estilos.dashboardBotonInicio}
        >
          <House size={17} />
          Ir al inicio
        </Link>
      </div>
    </nav>
  );
}
