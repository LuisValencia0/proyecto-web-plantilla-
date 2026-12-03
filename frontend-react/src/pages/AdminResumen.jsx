import useApi from "../hooks/useApi.js";
import TarjetaDato from "../components/TarjetaDato.jsx";
import GraficoBarras from "../components/GraficoBarras.jsx";
import { PASOS } from "../components/TimelinePedido.jsx";
import { formatearPrecio } from "../utils/precio.js";

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function AdminResumen() {
  const { datos: ordenes, cargando, error } = useApi("/api/ordenes/admin/todas");

  if (cargando) return <p className="py-10 text-gray-700">Cargando el resumen de la tienda…</p>;
  if (error) return <p className="py-10 text-accent-dark">{error}</p>;

  // Todo se calcula desde la lista de órdenes: no se guarda ningún número aparte
  const ventas = ordenes.reduce((suma, orden) => suma + orden.total, 0);
  const ticketPromedio = ordenes.length > 0 ? ventas / ordenes.length : 0;
  const clientes = new Set(ordenes.map((orden) => orden.usuario && orden.usuario._id)).size;
  const porEnviar = ordenes.filter(
    (orden) => orden.estado === "PAGO_CONFIRMADO" || orden.estado === "procesando",
  ).length;

  const porEstado = PASOS.map((paso) => ({
    etiqueta: paso.texto,
    valor: ordenes.filter((orden) => orden.estado === paso.estado).length,
  }));

  // Ventas por mes: se suma en un objeto cuya clave es "año-mes" y luego se ordena
  const totalPorMes = ordenes.reduce((acumulado, orden) => {
    const fecha = new Date(orden.createdAt);
    const clave = fecha.getFullYear() + "-" + String(fecha.getMonth() + 1).padStart(2, "0");
    acumulado[clave] = (acumulado[clave] || 0) + orden.total;
    return acumulado;
  }, {});
  const ventasPorMes = Object.keys(totalPorMes)
    .sort()
    .map((clave) => {
      const [anio, mes] = clave.split("-");
      return { etiqueta: MESES[Number(mes) - 1] + " " + anio, valor: totalPorMes[clave] };
    });

  // Productos más vendidos: unidades por nombre, de mayor a menor, los cinco primeros
  const unidades = {};
  ordenes.forEach((orden) => {
    orden.productos.forEach((linea) => {
      if (linea.producto) {
        unidades[linea.producto.nombre] = (unidades[linea.producto.nombre] || 0) + linea.cantidad;
      }
    });
  });
  const masVendidos = Object.entries(unidades)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([nombre, cantidad]) => ({ etiqueta: nombre, valor: cantidad }));

  return (
    <div className="flex flex-col gap-8">
      <header>
        <p className="font-mono text-xs uppercase tracking-widest text-gray-500">Administración</p>
        <h1 className="font-display font-bold text-4xl tracking-tighter mt-3">
          Resumen de la tienda<span className="text-accent">.</span>
        </h1>
      </header>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <TarjetaDato titulo="Ventas" valor={formatearPrecio(ventas)} detalle="en todas las órdenes" />
        <TarjetaDato titulo="Ticket promedio" valor={formatearPrecio(ticketPromedio)} detalle="por orden"/>
        <TarjetaDato titulo="Órdenes" valor={ordenes.length} detalle="en total" />
        <TarjetaDato titulo="Clientes" valor={clientes} detalle="con al menos una compra" />
        <TarjetaDato titulo="Por entregar" valor={porEnviar} detalle="pago confirmado o en proceso" />
      </div>

      <GraficoBarras titulo="Ventas por mes" datos={ventasPorMes} formato={formatearPrecio} />

      <div className="grid lg:grid-cols-2 gap-6">
        <GraficoBarras titulo="Órdenes por estado" datos={porEstado} />
        <GraficoBarras titulo="Productos más vendidos (unidades)" datos={masVendidos} />
      </div>
    </div>
  );
}

export default AdminResumen;