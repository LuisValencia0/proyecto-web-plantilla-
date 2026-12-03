import { useState } from "react";
import useApi from "../hooks/useApi.js";
import useEnviar from "../hooks/useEnviar.js";
import TimelinePedido, { PASOS, textoEstado } from "../components/TimelinePedido.jsx";
import { formatearPrecio } from "../utils/precio.js";

// Los estados que acepta el servidor
const ESTADOS = [...PASOS.map((paso) => paso.estado), "pendiente"];

function AdminOrdenes() {
  const { datos: ordenes, cargando, error } = useApi("/api/ordenes/admin/todas");
  const enviar = useEnviar();
  const [filtro, setFiltro] = useState("todos");
  const [cambios, setCambios] = useState({}); // estados ya guardados: { idDeLaOrden: "enviado" }
  const [guardando, setGuardando] = useState(null);
  const [mensaje, setMensaje] = useState("");

  if (cargando) return <p className="py-10 text-gray-700">Cargando las órdenes…</p>;
  if (error) return <p className="py-10 text-accent-dark">{error}</p>;

  // El estado que se ve: el que se acaba de guardar, o el que llegó del servidor
  function estadoDe(orden) {
    return cambios[orden._id] || orden.estado;
  }

  async function cambiarEstado(orden, estado) {
    setMensaje("");
    setGuardando(orden._id);
    try {
      const resultado = await enviar("/api/ordenes/" + orden._id + "/estado", { estado }, "PATCH");
      if (!resultado) return; // la sesión venció: el hook ya mandó a ingresar
      if (resultado.ok) {
        setCambios({ ...cambios, [orden._id]: estado });
      } else {
        setMensaje(resultado.datos.error || "No se pudo cambiar el estado");
      }
    } catch {
      setMensaje("No se pudo conectar al servidor");
    }
    setGuardando(null);
  }

  const visibles = filtro === "todos" ? ordenes : ordenes.filter((orden) => estadoDe(orden) === filtro);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-gray-500">Tienda</p>
          <h1 className="font-display font-bold text-4xl tracking-tighter mt-3">
            Órdenes<span className="text-accent">.</span>
          </h1>
        </div>
        <label className="flex items-center gap-3 text-sm font-semibold">
          Mostrar
          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="px-4 py-2.5 rounded-card border border-gray-300 bg-paper text-sm font-normal"
          >
            <option value="todos">Todas ({ordenes.length})</option>
            {ESTADOS.map((estado) => (
              <option key={estado} value={estado}>
                {textoEstado(estado)}
              </option>
            ))}
          </select>
        </label>
      </header>

      {mensaje && (
        <p role="alert" className="bg-gray-50 rounded-card p-4 text-sm font-semibold text-accent-dark">
          {mensaje}
        </p>
      )}

      {visibles.length === 0 ? (
        <p className="text-gray-700">No hay órdenes con ese estado.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {visibles.map((orden) => (
            <article
              key={orden._id}
              className="border border-gray-300 rounded-card p-6 flex flex-col gap-5"
            >
              <header className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-gray-500">
                    Pedido #{orden._id.slice(-6).toUpperCase()}
                  </p>
                  <p className="font-semibold mt-1">
                    {orden.usuario ? orden.usuario.nombre : "Cliente eliminado"}
                  </p>
                  <p className="text-sm text-gray-700">
                    {orden.usuario ? orden.usuario.email + " · " : ""}
                    {new Date(orden.createdAt).toLocaleDateString("es-CO", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <select
                  value={estadoDe(orden)}
                  onChange={(e) => cambiarEstado(orden, e.target.value)}
                  disabled={guardando === orden._id}
                  aria-label={"Estado del pedido " + orden._id.slice(-6).toUpperCase()}
                  className="px-4 py-2.5 rounded-card border border-gray-300 bg-paper text-sm font-semibold disabled:opacity-50"
                >
                  {ESTADOS.map((estado) => (
                    <option key={estado} value={estado}>
                      {textoEstado(estado)}
                    </option>
                  ))}
                </select>
              </header>

              <TimelinePedido estado={estadoDe(orden)} />

              <p className="text-sm text-gray-700">
                {orden.productos
                  .map((linea) => (linea.producto ? linea.producto.nombre : "Producto eliminado") + " × " + linea.cantidad)
                  .join(", ")}
              </p>

              <p className="text-right font-mono font-bold">Total {formatearPrecio(orden.total)}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminOrdenes;