import { useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";

// Devuelve una función para GUARDAR cambios en el backend (PUT por defecto, o el método que se indique)
// con el token de la sesión.
// Si el token venció, cierra la sesión y manda a ingresar, igual que useApi.
function useEnviar() {
  const { logout } = useContext(AuthContext);
  const navegar = useNavigate();
  const ubicacion = useLocation();

  async function enviar(ruta, cuerpo, metodo = "PUT") {
    const respuesta = await fetch("http://localhost:4000" + ruta, {
      method: metodo,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
      body: JSON.stringify(cuerpo),
    });

    const datos = await respuesta.json();

    // 401 o 403: la sesión no sirve. Pero un 403 de "rol" es otra cosa: la sesión está bien y falta permiso
    if (respuesta.status === 401 || (respuesta.status === 403 && !/rol/.test(datos.error))) {
      logout();
      navegar("/login", {
        state: {
          aviso: "Tu sesión terminó. Ingresa de nuevo para continuar",
          desde: ubicacion.pathname,
        },
      });
      return null;
    }

    return { ok: respuesta.ok, datos };
  }

  return enviar;
}

export default useEnviar;