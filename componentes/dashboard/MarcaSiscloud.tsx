import Link from "next/link";
import { Cloud } from "lucide-react";
import estilos from "./EncabezadoDashboard.module.css";

export default function MarcaSiscloud({ href }: { href: string }) {
  return (
    <Link href={href} className={estilos.dashboardMarca}>
      <span className={estilos.dashboardMarcaIcono}><Cloud size={23} aria-hidden="true" /></span>
      <span>
        <strong>SISCloud</strong>
        <small>Nube académica EMI</small>
      </span>
    </Link>
  );
}
