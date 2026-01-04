import { useState, useEffect, useRef } from "react";
import api from "../../api/axios.js";

export default function ProductModal({ onClose, onAddProduct }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(`/productos/search?query=${query}`);
        setResults(res.data || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2">
      <div className="bg-white w-full max-w-3xl rounded-lg shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center px-4 py-3 border-b bg-gray-100">
          <h2 className="text-lg font-semibold">Buscar producto</h2>
          <button onClick={onClose} className="text-xl text-gray-500 hover:text-red-500">
            ✕
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por código o descripción"
            className="w-full border rounded px-3 py-2"
          />
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <p className="text-center text-gray-500">Buscando…</p>
          ) : results.length === 0 ? (
            <p className="text-center text-gray-400">Sin resultados</p>
          ) : (
            <table className="w-full text-sm border">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-2">Código</th>
                  <th className="text-left p-2">Descripción</th>
                  <th className="text-center p-2">Stock</th>
                  <th className="text-right p-2">Precio</th>
                  <th className="text-right p-2"></th>
                </tr>
              </thead>
              <tbody>
                {results.map((p) => {
                  const noStock = p.stock <= 0;
                  return (
                    <tr
                      key={p.id}
                      className={`border-t ${noStock ? "opacity-50" : "hover:bg-gray-50"}`}
                    >
                      <td className="p-2">{p.code}</td>
                      <td className="p-2">{p.description}</td>
                      <td className="p-2 text-center">{p.stock}</td>
                      <td className="p-2 text-right">${p.price.toFixed(2)}</td>
                      <td className="p-2 text-right">
                        <button
                          disabled={noStock}
                          onClick={() =>
                            onAddProduct({
                              productId: p.id,
                              code: p.code,
                              description: p.description,
                              price: p.price,
                              qty: 1,
                              stock: p.stock,
                              subtotal: p.price,
                            })
                          }
                          className={`px-3 py-1 rounded text-white text-xs ${
                            noStock
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-blue-500 hover:bg-blue-600"
                          }`}
                        >
                          Agregar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
