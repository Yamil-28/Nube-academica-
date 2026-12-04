
"use client";

import CampoObligatorio from "@/componentes/CampoObligatorio";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { registrarUsuario } from "../acciones";

import estilos from "./page.module.css";

const estadoInicial = { error: "" };

function CampoContrasena({ id, etiqueta }: { id: string; etiqueta: string }) {
  const [visible, setVisible] = useState(false);
  const Icono = visible ? EyeOff : Eye;

  return (
    <div className={estilos.campo}>
      <label htmlFor={id}>{etiqueta}<CampoObligatorio /></label>
      <div className={estilos.entradaContrasena}>
        <input id={id} name={id} type={visible ? "text" : "password"}
          minLength={8} maxLength={72} autoComplete="new-password" required />
        <button type="button" onClick={() => setVisible(!visible)}
          aria-controls={id} aria-label={`${visible ? "Ocultar" : "Mostrar"} ${etiqueta.toLowerCase()}`}>
          <Icono size={19} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default function FormularioRegistro({ puedeCrearAdministrador }: { puedeCrearAdministrador: boolean }) {
  const [estado, accion, pendiente] = useActionState(
    registrarUsuario,
    estadoInicial
  );

  return (
    <form action={accion} className={estilos.formulario}>
      <div className={estilos.campo}>
        <label htmlFor="nombre">Nombre completo<CampoObligatorio /></label>
        <input
          id="nombre"
          name="nombre"
          placeholder="Ej. Juan Pérez"
          maxLength={120}
          required
        />
      </div>

      <div className={estilos.campo}>
        <label htmlFor="usuario">Nombre de usuario<CampoObligatorio /></label>
        <input
          id="usuario"
          name="usuario"
          placeholder="Ej. juan.perez"
          minLength={3}
          maxLength={50}
          pattern="[a-zA-Z0-9._-]{3,50}"
          required
        />
      </div>

      <div className={estilos.campo}>
        <label htmlFor="rol">Rol del usuario<CampoObligatorio /></label>
        <select id="rol" name="rol" defaultValue="" required>
          <option value="" disabled>
            Seleccionar rol
          </option>
          {puedeCrearAdministrador && <option value="ADMINISTRADOR">Administrador</option>}
          <option value="DOCENTE">Docente</option>
          <option value="ESTUDIANTE">Estudiante</option>
        </select>
      </div>

      <CampoContrasena id="contrasena" etiqueta="Contraseña" />
      <CampoContrasena id="confirmar" etiqueta="Confirmar contraseña" />

      {estado.error && (
        <p className={estilos.error} role="alert">
          {estado.error}
        </p>
      )}

      <div className={estilos.acciones}>
        <Link
          href="/administrador/usuarios"
          className={estilos.cancelar}
        >
          Cancelar
        </Link>

        <button
          type="submit"
          disabled={pendiente}
          className={estilos.guardar}
        >
          {pendiente ? "Registrando..." : "Registrar usuario"}
        </button>
      </div>
    </form>
  );
}
