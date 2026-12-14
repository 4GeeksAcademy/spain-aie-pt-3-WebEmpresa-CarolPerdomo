import dynamic from "next/dynamic";

const InventoryOrders = dynamic(() =>
  import("@/components/inventory-orders").then((mod) => ({ default: mod.InventoryOrders })),
  { loading: () => <div className="flex items-center justify-center min-h-screen">Cargando...</div> }
);

export default function InventoryOrdersPage() {
  return <InventoryOrders />;
}
