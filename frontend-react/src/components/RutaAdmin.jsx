import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
import RutaPrivada from "./RutaPrivada.jsx";

function SinPermiso() {
  return (
    <section className="max-w-md mx-auto text-center flex flex-col items-center gap-5 py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-gray-500">Error 403</p>
      <h1 className="font-display font-bold text-4xl tracking-tighter">
        No tienes permiso para entrar aquí<span className="text-accent">.</span>
      </h1>
      <p className="text-gray-700">Esta zona es solo para administradores de la tienda.</p>
      <Link
        to="/"
        className="bg-ink text-paper px-6 py-3 rounded-card text-sm font-semibold hover:bg-accent transition-colors"
      >
        Volver al inicio
      </Link>
    </section>
  );
}

// Un portero de dos filtros: primero que haya sesión (RutaPrivada) y después que el rol sea admin
function RutaAdmin({ children }) {
  const { rol } = useContext(AuthContext);

  return <RutaPrivada>{rol === "admin" ? children : <SinPermiso />}</RutaPrivada>;
}

export default RutaAdmin;