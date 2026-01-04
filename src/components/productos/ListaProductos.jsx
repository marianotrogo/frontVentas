import { useEffect, useState, useMemo } from "react";
import api from "../../api/axios.js";
import EditarProducto from "./EditarProducto.jsx";

export default function ListaProductos() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [productoEdit, setProductoEdit] = useState(null);

  const fetchProducts = async () => {
    try {
      const res = await api.get("/productos");
      setProductos(res.data);
    } catch (error) {
      console.error("Error al obtener productos", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filtered = useMemo(() => {
    return productos
      .filter(
        (p) =>
          p.code.toLowerCase().includes(search.toLowerCase()) ||
          p.description.toLowerCase().includes(search.toLowerCase())
      )
      .sort((a, b) =>
        a.code.localeCompare(b.code, undefined, { numeric: true })
      );
  }, [productos, search]);

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar este producto?")) return;
    try {
      await api.delete(`/productos/${id}`);
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-4">
      {/* Buscador */}
      <input
        type="text"
        placeholder="Buscar por código o descripción..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="border px-3 py-2 w-full rounded"
      />

      {/* Estados */}
      {loading ? (
        <p className="text-sm text-gray-500">Cargando productos...</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-gray-500">No se encontraron productos.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-200 text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2 text-left">Código</th>
                <th className="border p-2 text-left">Descripción</th>
                <th className="border p-2 text-left">Categoría</th>
                <th className="border p-2 text-left">Costo</th>
                <th className="border p-2 text-left">Precio</th>
                <th className="border p-2 text-left">Stock</th>
                <th className="border p-2 text-left">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="border px-2 py-1">{p.code}</td>
                  <td className="border px-2 py-1">{p.description}</td>
                  <td className="border px-2 py-1">
                    {p.category?.name || "-"}
                  </td>
                  <td className="border px-2 py-1">
                    {p.cost != null ? `$${p.cost.toFixed(2)}` : "-"}
                  </td>
                  <td className="border px-2 py-1">
                    ${p.price.toFixed(2)}
                  </td>
                  <td className="border px-2 py-1">
                    {p.stock}
                  </td>
                  <td className="border px-2 py-1 flex gap-1">
                    <button
                      className="bg-blue-500 text-white px-2 py-1 rounded text-xs"
                      onClick={() => setProductoEdit(p)}
                    >
                      Editar
                    </button>
                    <button
                      className="bg-red-500 text-white px-2 py-1 rounded text-xs"
                      onClick={() => handleDelete(p.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal edición */}
      {productoEdit && (
        <EditarProducto
          producto={productoEdit}
          onClose={() => {
            setProductoEdit(null);
            fetchProducts();
          }}
        />
      )}
    </div>
  );
}
