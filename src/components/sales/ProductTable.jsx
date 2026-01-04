export default function ProductsTable({
  products,
  onRemove,
  onUpdateQty,
}) {
  return (
    <div className="w-full mt-3 overflow-x-auto">
      <table className="w-full border text-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="text-left p-2">Código</th>
            <th className="text-left p-2">Descripción</th>
            <th className="text-center p-2">Cant.</th>
            <th className="text-right p-2">Precio</th>
            <th className="text-right p-2">Subtotal</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {products.map((p) => (
            <tr key={p.productId} className="border-t">
              <td className="p-2">{p.code}</td>
              <td className="p-2">{p.description}</td>

              <td className="p-2 text-center">
                <input
                  type="number"
                  min={1}
                  max={p.stock}
                  value={p.qty}
                  onChange={(e) =>
                    onUpdateQty(p.productId, Number(e.target.value))
                  }
                  className="w-16 border rounded text-center"
                />
              </td>

              <td className="p-2 text-right">
                ${p.price.toFixed(2)}
              </td>

              <td className="p-2 text-right">
                ${p.subtotal.toFixed(2)}
              </td>

              <td className="p-2 text-right">
                <button
                  onClick={() => onRemove(p.productId)}
                  className="text-red-500 hover:text-red-700"
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
