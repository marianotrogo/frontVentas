import { useState, useEffect } from "react";
import api from "../api/axios.js";
import ClientSearch from "../components/sales/ClientSearch";
import ProductsTable from "../components/sales/ProductTable";
import SaleSummary from "../components/sales/SaleSumary";
import ExchangeButton from "../components/sales/ExchangeButton";
import ProductModal from "../components/sales/ProductModal";
import ModalCobro from "../components/sales/ModalCobro.jsx";
import { printTicket } from "../utils/printTicket.js";
import toast from "react-hot-toast";

export default function SalesPage() {
  const [client, setClient] = useState(null);
  const [products, setProducts] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [surcharge, setSurcharge] = useState(0);
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [showCobroModal, setShowCobroModal] = useState(false);
  const [isExchangeMode, setIsExchangeMode] = useState(false);
  

  /* ===================== CALCULOS ===================== */
  useEffect(() => {
    const totalIngresos = products
      .filter((p) => p.isReturn)
      .reduce((acc, p) => acc + p.subtotal, 0);

    const totalEgresos = products
      .filter((p) => !p.isReturn)
      .reduce((acc, p) => acc + p.subtotal, 0);

    const sub = totalEgresos - totalIngresos;
    const discountAmount = sub * (discount / 100);
    const surchargeAmount = sub * (surcharge / 100);
    const totalCalculado = sub - discountAmount + surchargeAmount;

    setSubtotal(sub);
    setTotal(totalCalculado);
  }, [products, discount, surcharge]);

  /* ===================== PRODUCTOS ===================== */
  const handleAddProduct = (product) => {
    setProducts((prev) => {
      const exists = prev.find(
        (p) => p.productId === product.productId
      );

      if (exists) {
        if (exists.qty >= exists.stock) return prev;

        return prev.map((p) =>
          p.productId === product.productId
            ? {
              ...p,
              qty: p.qty + 1,
              subtotal: (p.qty + 1) * p.price,
            }
            : p
        );
      }

      return [
        ...prev,
        {
          ...product,
          qty: 1,
          subtotal: product.price,
          isReturn: false,
        },
      ];
    });
  };

  const handleUpdateQty = (productId, qty) => {
    if (qty < 1) return;

    setProducts((prev) =>
      prev.map((p) =>
        p.productId === productId
          ? {
            ...p,
            qty: Math.min(qty, p.stock),
            subtotal: Math.min(qty, p.stock) * p.price,
          }
          : p
      )
    );
  };

  const handleRemoveProduct = (productId) => {
    setProducts((prev) =>
      prev.filter((p) => p.productId !== productId)
    );
  };

  const handleToggleReturn = (productId) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.productId === productId
          ? { ...p, isReturn: !p.isReturn }
          : p
      )
    );
  };

  /* ===================== CONFIRMAR VENTA ===================== */
  const handleConfirmSale = async (paymentData, print = false) => {
    if (products.length === 0) {
      toast.error("Agrega productos antes de confirmar la venta");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Usuario no autenticado");
      return;
    }

    const itemsPayload = products.map((p) => ({
      productId: Number(p.productId),
      code: p.code,
      description: p.description,
      price: p.price,
      qty: p.qty,
      subtotal: p.subtotal,
      isReturn: p.isReturn,
    }));

    const payload = {
      ...(client?.id && { clientId: Number(client.id) }),

      subtotal,
      discount,
      surcharge,
      total,
      paymentType: paymentData.paymentType,
      paymentDetails: paymentData.paymentDetails || [],
      items: itemsPayload,

    };

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await api.post("/sales", payload, config);

      if (print) {
        printTicket({ ...res.data.sale });
      }

      toast.success(
        payload.isExchange
          ? "🔄 Cambio registrado correctamente"
          : "✅ Venta registrada correctamente"
      );

      // Reset
      setClient(null);
      setProducts([]);
      setDiscount(0);
      setSurcharge(0);
      setSubtotal(0);
      setTotal(0);
      setShowCobroModal(false);
    } catch (error) {
      console.error("Error creando venta:", error);
      toast.error(
        error.response?.data?.message || "Error al crear la venta"
      );
    }
  };

  /* ===================== RENDER ===================== */
  return (
    <div className="p-4 sm:p-6 space-y-5 bg-gray-50 min-h-screen">
      <h1 className="text-xl sm:text-2xl font-semibold text-gray-800 border-b pb-2">
         Nueva Venta
      </h1>

      {/* 🔹 Controles superiores */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded-md shadow-sm hover:bg-blue-600 transition text-sm sm:text-base"
        >
          🔍 Buscar Producto
        </button>

        <div className="flex-1 w-full">
          <ClientSearch onSelect={setClient} />
          {client && (
            <p className="text-xs text-gray-600 mt-1 text-center sm:text-left">
              Cliente:{" "}
              <span className="font-medium">{client ? client.name : "Consumidor Final"}</span>
            </p>
          )}
        </div>

        <div className="flex justify-center sm:justify-end">
          <ExchangeButton
            isExchangeMode={isExchangeMode}
            onToggle={setIsExchangeMode}
          />
        </div>
      </div>

      {/* 🔹 Cuerpo principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mt-4">
        {/* Tabla */}
        <div className="lg:col-span-2 bg-white border rounded-md shadow-sm p-3 overflow-x-auto">
          <ProductsTable
            products={products}
            onRemove={handleRemoveProduct}
            onUpdateQty={handleUpdateQty}
            onToggleReturn={handleToggleReturn}
            isExchangeMode={isExchangeMode}
          />
        </div>

        {/* Resumen */}
        <div className="bg-white border rounded-md shadow-sm p-3">
          <SaleSummary
            subtotal={subtotal}
            discount={discount}
            surcharge={surcharge}
            total={total}
            onDiscountChange={setDiscount}
            onSurchargeChange={setSurcharge}
            products={products}
          />
        </div>
      </div>

      {/* Confirmar */}
      <div className="flex justify-center sm:justify-end">
        <button
          className="bg-green-500 text-white px-6 py-2 rounded-md shadow-sm hover:bg-green-600 transition text-sm sm:text-base w-full sm:w-auto"
          onClick={() => setShowCobroModal(true)}
        >
           Confirmar Venta
        </button>
      </div>

      {showCobroModal && (
        <ModalCobro
          total={total}
          client={client}
          onClose={() => setShowCobroModal(false)}
          onConfirm={(paymentData, print) =>
            handleConfirmSale(paymentData, print)
          }
        />
      )}

      {showModal && (
        <ProductModal
          onClose={() => setShowModal(false)}
          onAddProduct={handleAddProduct}
        />
      )}
    </div>
  );
}
