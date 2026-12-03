import DashboardLayout from "../components/DashboardLayout.jsx";

// Las secciones del menú lateral: cada una tiene un título y su lista de enlaces
const SECCIONES = [
  {
    titulo: "General",
    enlaces: [
      { ruta: "/cuenta", texto: "Resumen", fin: true },
      { ruta: "/cuenta/perfil", texto: "Mi perfil" },
    ],
  },
  {
    titulo: "Compras",
    enlaces: [
      { ruta: "/cuenta/pedidos", texto: "Mis pedidos" },
      { ruta: "/cuenta/favoritos", texto: "Favoritos" },
    ],
  },
  {
    titulo: "Seguridad",
    enlaces: [{ ruta: "/cuenta/seguridad", texto: "Cambiar contraseña" }],
  },
];
// La sesión ya la comprueba RutaPrivada en App.jsx: aquí solo se arma el panel

function Cuenta() {
  return <DashboardLayout titulo="mi cuenta" secciones={SECCIONES} />;
}

export default Cuenta;
