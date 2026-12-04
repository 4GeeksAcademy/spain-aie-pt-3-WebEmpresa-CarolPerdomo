import dynamic from "next/dynamic";

const InventoryProducts = dynamic(() =>
  import("@/components/inventory-products").then((mod) => ({ default: mod.InventoryProducts })),
  { loading: () => <div className="flex items-center justify-center min-h-screen">Cargando...</div> }
);

export default function InventoryProductsPage() {
  return <InventoryProducts />;
}
