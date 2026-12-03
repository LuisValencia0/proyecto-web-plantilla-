import { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import { CartContext } from "../context/CartContext.jsx";
import BotonFavorito from "../components/BotonFavorito.jsx";

function ProductoDetalle() {
  const { id } = useParams();

  const { agregarAlCarrito } = useContext(CartContext);
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [agregado, setAgregado] = useState(false);
  const [otros, setOtros] = useState([]);

  useEffect(() => {
    setCargando(true);
    setError(null);
    setAgregado(false);
    fetch("http://localhost:4000/api/productos/" + id)
      .then((res) => {
        if (!res.ok) throw new Error("No encontrado");
        return res.json();
      })
      .then((datos) => setProducto(datos))
      .catch(() => setError("Producto no encontrado"))
      .finally(() => setCargando(false));
  }, [id]);

  useEffect(() => {
    fetch("http://localhost:4000/api/productos")
      .then((res) => res.json())
      .then((datos) => setOtros(datos))
      .catch(() => setOtros([]));
  }, []);

  useEffect(() => {
    if (!producto) return;
    const tituloAnterior = document.title;
    document.title = producto.nombre + " | TechStore";

    return () => {
      document.title = tituloAnterior;
    };
  }, [producto]);

  const relacionados = otros
    .filter((p) => String(p.id) !== id)
    .slice(0, 3);

  function agregar() {
    agregarAlCarrito({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
    });
    setAgregado(true);
  }

  if (cargando) {
    return <p className="text-center py-20 text-gray-500">Cargando producto...</p>;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center text-center gap-4 py-20">
        <p className="text-accent-dark">{error}</p>
        <Link
          to="/productos"
          className="font-semibold underline hover:text-accent transition-colors"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-8">
        <Link
          to="/productos"
          className="text-sm font-semibold text-gray-700 hover:text-ink transition-colors"
        >
          ← Volver al catálogo
        </Link>

        <div className="grid gap-10 md:grid-cols-2">
          <img
            src={producto.imagen.replace("w=400&h=250", "w=1000&h=1250")}
            alt={producto.nombre}
            className="w-full aspect-[4/5] object-cover rounded-3xl"
          />

          <div className="flex flex-col gap-5 md:py-6">
            <span className="font-mono text-[11px] font-bold tracking-wider text-gray-500">
              REF {String(producto.id).padStart(2, "0")}
            </span>
            <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight leading-tight">
              {producto.nombre}
            </h1>
            <p className="text-gray-700 text-lg leading-relaxed">
              {producto.descripcion}
            </p>
            <p className="font-mono text-3xl font-bold">{producto.precio}</p>

            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={agregar}
                disabled={agregado}
                className="flex-1 bg-ink text-paper rounded-card py-4 px-6 text-sm font-semibold hover:bg-accent transition-colors disabled:opacity-60 disabled:hover:bg-ink"
              >
                {agregado ? "Agregado al carrito" : "Agregar al carrito"}
              </button>
              <BotonFavorito
                producto={{
                  id: producto.id,
                  nombre: producto.nombre,
                  precio: producto.precio,
                  imagen: producto.imagen,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="flex flex-col gap-6 pt-8 border-t border-gray-200">
          <h2 className="font-display font-bold text-2xl tracking-tight">
            También te puede interesar
          </h2>

          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {relacionados.map((p) => (
              <Link
                key={p.id}
                to={"/productos/" + p._id}
                className="group flex flex-col gap-3 rounded-card p-3 hover:bg-gray-50 transition-colors"
              >
                <img
                  src={p.imagen}
                  alt={p.nombre}
                  className="w-full aspect-[16/10] object-cover rounded-2xl"
                />
                  <span className="font-semibol">{p.nombre}</span>
                  <span className="font-mono text-sm text-gray-500">{p.precio}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default ProductoDetalle;
