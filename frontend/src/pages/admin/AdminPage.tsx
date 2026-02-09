import { useState } from "react";
import { useAdminProducts } from "../../hooks/useAdminProducts";
import { useAdminOrders } from "../../hooks/useAdminOrders";
import { Toaster } from "react-hot-toast";
import { AdminOrderTab } from "./AdminOrderTab";
import { AdminProductTab } from "./AdminProductTab";
import { ProductFormModal } from "../../components/product/ProductFormModal";
import {
    Package,
    Receipt,
    LogOut,
    ChevronRight,
    LayoutDashboard,
    Plus
} from "lucide-react";
import { OrderDetailsModal } from "../../components/order/OrderDetailsModal";
import type { Product } from "../../types/Product";
import type { Order } from "../../types/Order";

export function AdminPage() {
    const [activeTab, setActiveTab] = useState<"products" | "orders">("products");

    // Product Hook Logic
    const {
        products,
        page: pPage,
        totalPages: pTotal,
        isLoading: pLoading,
        setPage: setPPage,
        deleteProduct,
        refresh: refreshProds
    } = useAdminProducts();

    // Order Hook Logic
    const {
        orders,
        page: oPage,
        totalPages: oTotal,
        isLoading: oLoading,
        setPage: setOPage,
        updateStatus,
    } = useAdminOrders();

    // Modals State
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

    // Handlers
    const openEditProductModal = (product: Product) => {
        setSelectedProduct(product);
        setIsProductModalOpen(true);
    };

    const openCreateProductModal = () => {
        setSelectedProduct(null);
        setIsProductModalOpen(true);
    };

    const handleViewOrderDetails = (order: Order) => {
        setSelectedOrderId(order.id);
        setIsOrderModalOpen(true);
    };

    return (
        <div className="min-h-screen bg-slate-50 flex font-sans antialiased">
            <Toaster position="top-right" />

            {/* Global Product Form */}
            <ProductFormModal
                isOpen={isProductModalOpen}
                onClose={() => setIsProductModalOpen(false)}
                productToEdit={selectedProduct}
                onSuccess={refreshProds}
            />

            <OrderDetailsModal
                isOpen={isOrderModalOpen}
                onClose={() => setIsOrderModalOpen(false)}
                orderId={selectedOrderId}
                onUpdateStatus={updateStatus}
            />

            {/* Sidebar */}
            <aside className="hidden md:flex w-80 bg-slate-900 text-white flex-col sticky top-0 h-screen shadow-2xl">
                <div className="p-10 border-b border-slate-800">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="bg-blue-600 p-2 rounded-xl">
                            <LayoutDashboard size={24} />
                        </div>
                        <h1 className="text-2xl font-black tracking-tighter">
                            Local<span className="text-blue-500">Admin</span>
                        </h1>
                    </div>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
                        Sessão Administrativa
                    </p>
                </div>

                <nav className="flex-1 p-6 space-y-3">
                    <button
                        onClick={() => setActiveTab("products")}
                        className={`w-full flex items-center justify-between p-5 rounded-[24px] transition-all duration-300 group ${activeTab === "products"
                            ? "bg-blue-600 shadow-xl shadow-blue-600/20"
                            : "hover:bg-slate-800 text-slate-400"
                            }`}
                    >
                        <div className="flex items-center gap-4 font-black text-sm uppercase tracking-tighter">
                            <Package
                                size={20}
                                className={activeTab === "products" ? "text-white" : "text-slate-500"}
                            />
                            Estoque
                        </div>
                        {activeTab === "products" && <ChevronRight size={18} />}
                    </button>

                    <button
                        onClick={() => setActiveTab("orders")}
                        className={`w-full flex items-center justify-between p-5 rounded-[24px] transition-all duration-300 group ${activeTab === "orders"
                            ? "bg-blue-600 shadow-xl shadow-blue-600/20"
                            : "hover:bg-slate-800 text-slate-400"
                            }`}
                    >
                        <div className="flex items-center gap-4 font-black text-sm uppercase tracking-tighter">
                            <Receipt
                                size={20}
                                className={activeTab === "orders" ? "text-white" : "text-slate-500"}
                            />
                            Pedidos
                        </div>
                        {activeTab === "orders" && <ChevronRight size={18} />}
                    </button>
                </nav>

                <div className="p-8 border-t border-slate-800">
                    <button
                        onClick={() => window.location.href = '/'}
                        className="w-full flex items-center gap-3 p-4 text-slate-500 hover:text-white transition-colors font-black text-xs uppercase tracking-widest"
                    >
                        <LogOut size={18} /> Sair do Painel
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-10 lg:p-16 overflow-y-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
                    <div>
                        <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-2">
                            {activeTab === "products" ? "Inventário" : "Pedidos"}
                        </h2>
                        <p className="text-slate-500 font-bold text-lg">
                            {activeTab === "products"
                                ? "Gerencie seu catálogo de produtos e níveis de estoque."
                                : "Monitore e atualize o status das suas vendas em tempo real."}
                        </p>
                    </div>

                    {activeTab === "products" && (
                        <button
                            onClick={openCreateProductModal}
                            className="bg-slate-900 text-white px-10 py-5 rounded-[24px] font-black text-xs hover:bg-blue-600 transition shadow-2xl active:scale-95 uppercase tracking-[0.1em] flex items-center gap-3"
                        >
                            <Plus size={20} /> Adicionar Produto
                        </button>
                    )}
                </header>

                <div className="max-w-[1200px]">
                    {activeTab === "products" ? (
                        <AdminProductTab
                            products={products}
                            page={pPage}
                            totalPages={pTotal}
                            isLoading={pLoading}
                            onPageChange={setPPage}
                            onEdit={openEditProductModal}
                            onDelete={deleteProduct}
                        />
                    ) : (
                        <AdminOrderTab
                            orders={orders}
                            page={oPage}
                            totalPages={oTotal}
                            isLoading={oLoading}
                            onPageChange={setOPage}
                            onUpdateStatus={updateStatus}
                            onEdit={handleViewOrderDetails}
                        />
                    )}
                </div>
            </main>
        </div>
    );
}