import { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";

// Un portero: deja pasar a sus "children" solo si hay una sesión válida.
// Si no, manda al Login y se acuerda de la página a la que se quería entrar.
function RutaPrivada({ children }) {
  const { usuario, verificando } = useContext(AuthContext);
  const ubicacion = useLocation();

  // Todavía se está comprobando con el servidor si la sesión guardada sirve
  if (verificando) {
    return <p className="py-16 text-center text-gray-700">Verificando tu sesión…</p>;
  }

  if (!usuario) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ aviso: "Inicia sesión para continuar", desde: ubicacion.pathname }}
      />
    );
  }

  return children;
}

export default RutaPrivada;