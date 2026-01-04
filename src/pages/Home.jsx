import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function Home() {
  const navigate = useNavigate();

  const sections = [
    { name: "Ventas", path: "/ventas" },
    { name: "Productos", path: "/productos" },
    { name: "Clientes", path: "/clientes" },
    { name: "Reportes", path: "/reportes" },
    { name: "Configuración", path: "/configuracion" },
  ];

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-50 py-10 px-4 md:px-8">
      {/* Título */}
      <h1 className="text-2xl md:text-3xl font-bold mb-8 text-gray-800 text-center">
        Panel Principal
      </h1>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 w-full max-w-5xl">
        {sections.map((sec) => (
          <motion.button
            key={sec.name}
            onClick={() => navigate(sec.path)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="
              flex items-center justify-center
              h-20 rounded-2xl
              bg-blue-600 text-white font-semibold
              shadow-md hover:bg-blue-700 hover:shadow-lg
              focus:outline-none select-none
            "
          >
            {sec.name}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
