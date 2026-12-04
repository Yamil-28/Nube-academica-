"use client";

import { usePathname } from "next/navigation";
import { encontrarSubmenu } from "@/lib/menusDashboard";
import estilos from "./TituloSeccion.module.css";

export default function TituloSeccion({ titulo, seccion, invertido = false }: {
  titulo: string;
  seccion?: string;
  invertido?: boolean;
}) {
  const ruta = usePathname();
  const rol = ruta.split("/")[1]?.toUpperCase();
  const coincidencia = rol === "ADMINISTRADOR" || rol === "DOCENTE" || rol === "ESTUDIANTE"
    ? encontrarSubmenu(rol, ruta)
    : undefined;
  const etiqueta = coincidencia?.menu.nombre ?? seccion;
  const tituloVisible = coincidencia?.submenu.ruta === ruta ? coincidencia.submenu.nombre : titulo;

  return (
    <div className={`${estilos.bloque} ${invertido ? estilos.invertido : ""}`}>
      {etiqueta && <span className={estilos.seccion}>{etiqueta}</span>}
      <h1 className={estilos.titulo}>{tituloVisible}</h1>
    </div>
  );
}
