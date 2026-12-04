
"use client";

import CampoObligatorio from "@/componentes/CampoObligatorio";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import CaptchaLetras from "./CaptchaLetras";
import estilos from "./FormularioAcceso.module.css";

export default function FormularioAcceso() {
  const router = useRouter();

  const [usuario, establecerUsuario] = useState("");
  const [contrasena, establecerContrasena] = useState("");
  const [mostrarContrasena, establecerMostrarContrasena] =
    useState(false);

  const [codigoCaptcha, establecerCodigoCaptcha] = useState("");
  const [versionCaptcha, establecerVersionCaptcha] = useState(0);

  const [mensaje, establecerMensaje] = useState("");
  const [procesando, establecerProcesando] = useState(false);

  // Generar un nuevo CAPTCHA
  function actualizarCaptcha() {
    establecerCodigoCaptcha("");
    establecerVersionCaptcha((anterior) => anterior + 1);
  }

  // Iniciar sesión
  async function iniciarSesion(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!usuario.trim() || !contrasena || codigoCaptcha.length !== 5) {
      establecerMensaje(
        "Completa el usuario, la contraseña y los cinco caracteres del CAPTCHA."
      );
      return;
    }

    establecerProcesando(true);
    establecerMensaje("");
    let redirigiendo = false;

    try {
      const respuesta = await fetch("/api/iniciar-sesion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          usuario: usuario.trim(),
          contrasena,
          codigoCaptcha,
        }),
      });

      const resultado = await respuesta.json();

      if (respuesta.ok && resultado.correcto) {
        // Solo permitir rutas conocidas
        const rutasPermitidas = [
          "/administrador",
          "/docente",
          "/estudiante",
        ];

        if (
          typeof resultado.ruta === "string" &&
          rutasPermitidas.includes(resultado.ruta)
        ) {
          establecerMensaje("Inicio de sesión correcto. Redirigiendo...");
          router.replace(resultado.ruta);
          redirigiendo = true;
          return;
        }

        establecerMensaje("El servidor devolvió una ruta no válida.");
      } else {
        establecerMensaje(
          resultado.mensaje || "No se pudo iniciar sesión."
        );
      }
    } catch {
      establecerMensaje(
        "Error de conexión. Inténtalo nuevamente."
      );
    } finally {
      if (!redirigiendo) {
        establecerProcesando(false);
        actualizarCaptcha();
      }
    }
  }

  return (
    <form
      className={estilos.formularioAcceso}
      onSubmit={iniciarSesion}
    >
      <div className={estilos.accesoEncabezado}>
        <span className={estilos.accesoEtiqueta}>
          ACCESO INSTITUCIONAL
        </span>

        <h2>Iniciar sesión</h2>

        <p>
          Ingresa tus credenciales para acceder a SISCloud.
        </p>
      </div>

      {/* USUARIO */}
      <div className={estilos.campoFormulario}>
        <label htmlFor="usuario">Usuario<CampoObligatorio /></label>

        <input
          id="usuario"
          type="text"
          placeholder="Ingresa tu usuario"
          autoComplete="username"
          value={usuario}
          onChange={(evento) =>
            establecerUsuario(evento.target.value)
          }
          disabled={procesando}
          required
        />
      </div>

      {/* CONTRASEÑA */}
      <div className={estilos.campoFormulario}>
        <label htmlFor="contrasena">Contraseña<CampoObligatorio /></label>

        <div className={estilos.campoContrasena}>
          <input
            id="contrasena"
            type={mostrarContrasena ? "text" : "password"}
            placeholder="Ingresa tu contraseña"
            autoComplete="current-password"
            value={contrasena}
            onChange={(evento) =>
              establecerContrasena(evento.target.value)
            }
            disabled={procesando}
            required
          />

          <button
            type="button"
            onClick={() =>
              establecerMostrarContrasena(!mostrarContrasena)
            }
            disabled={procesando}
          >
            {mostrarContrasena ? "Ocultar" : "Mostrar"}
          </button>
        </div>
      </div>

      {/* CAPTCHA */}
      <CaptchaLetras
        codigo={codigoCaptcha}
        establecerCodigo={establecerCodigoCaptcha}
        version={versionCaptcha}
        actualizar={actualizarCaptcha}
      />

      {/* MENSAJES */}
      {mensaje && (
        <p className={estilos.mensajeAcceso} role="status">
          {mensaje}
        </p>
      )}

      {/* BOTÓN DE INGRESO */}
      <button
        type="submit"
        className={estilos.botonAcceso}
        disabled={procesando || codigoCaptcha.length !== 5}
      >
        {procesando
          ? "Verificando credenciales..."
          : "Ingresar al sistema →"}
      </button>

      <p className={estilos.accesoNota}>
        Sistema de Gestión de Proyectos Académicos
      </p>
    </form>
  );
}
