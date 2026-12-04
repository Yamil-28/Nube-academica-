"use client";

import { usePathname } from "next/navigation";
import MarcaSiscloud from "@/componentes/dashboard/MarcaSiscloud";
import estilos from "@/componentes/dashboard/EncabezadoDashboard.module.css";
import EncabezadoInstitucional from "@/componentes/EncabezadoInstitucional";
import PiePagina from "@/componentes/PiePagina";

export default function CabeceraSegunRuta() {
  const ruta = usePathname();

  if (ruta === "/") {
    return <EncabezadoInstitucional />;
  }

  if (ruta !== "/iniciar-sesion") return null;

  return (
    <header className={`${estilos.dashboardEncabezado} ${estilos.encabezadoAcceso}`}>
      <MarcaSiscloud href="/" />
    </header>
  );
}

export function PiePublico() {
  const ruta = usePathname();
  return ruta === "/iniciar-sesion" ? <PiePagina /> : null;
}
