import { useState, useEffect } from "react";
import api from "../../api/axios.js";

export default function NuevoProducto() {
  const [form, setForm] = useState({
    code: "",
    description: "",
    price: "",
    cost: "",
    stock: "",
    categoryId: "",
  });

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/categorias");
        setCategories(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/productos", {
        code: form.code,
        description: form.description,
        price: parseFloat(form.price),
        cost: form.cost ? parseFloat(form.cost) : null,
        stock: parseInt(form.stock),
        categoryId: form.categoryId ? parseInt(form.categoryId) : null,
      });
      alert("Producto creado correctamente");
      setForm({
        code: "",
        description: "",
        price: "",
        cost: "",
        stock: "",
        categoryId: "",
      });
    } catch (err) {
      console.error(err);
      alert("Error al crear producto");
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Nuevo Producto</h2>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 max-w-md">
        <input name="code" value={form.code} onChange={handleChange} placeholder="Código" className="border px-2 py-1" />
        <input name="description" value={form.description} onChange={handleChange} placeholder="Descripción" className="border px-2 py-1" />
        <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="Precio" className="border px-2 py-1" />
        <input name="cost" type="number" value={form.cost} onChange={handleChange} placeholder="Costo" className="border px-2 py-1" />
        <input name="stock" value={form.stock} onChange={handleChange} placeholder="Stock" className="border px-2 py-1" />
        <select name="categoryId" value={form.categoryId} onChange={handleChange} className="border px-2 py-1">
          <option value="">Seleccionar categoría</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>


        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">Guardar Producto</button>
      </form>
    </div>
  );
}
