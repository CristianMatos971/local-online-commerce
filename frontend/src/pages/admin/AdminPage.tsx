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
import SearchBar from "../../components/ui/SearchBar";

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
        refresh: refreshProds,
        filters,
        setFilters,
    } = useAdminProducts();

    // Order Hook Logic
    const {
        orders,
        page: oPage,
        totalPages: oTotal,
        isLoading: oLoading,
        setPage: setOPage,
        updateStatus,
        orderFilters,
        setOrderFilters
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
        <div className="min-h-screen bg-zinc-200 flex font-sans antialiased">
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
                        <div className="bg-indigo-600 p-2 rounded-xl">
                            <LayoutDashboard size={24} />
                        </div>
                        <h1 className="text-2xl font-black tracking-tighter">
                            Local<span className="text-indigo-500">Admin</span>
                        </h1>
                    </div>
                    <p className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em]">
                        Sessão Administrativa
                    </p>
                </div>

                <nav className="flex-1 p-6 space-y-3">
                    <button
                        onClick={() => setActiveTab("products")}
                        className={`w-full flex items-center justify-between p-5 rounded-[24px] transition-all duration-300 group ${activeTab === "products"
                            ? "bg-indigo-600 shadow-xl shadow-indigo-600/20"
                            : "hover:bg-zinc-600 text-zinc-400"
                            }`}
                    >
                        <div className="flex items-center gap-4 font-black text-sm uppercase tracking-tighter">
                            <Package
                                size={20}
                                className={activeTab === "products" ? "text-white" : "text-zinc-500"}
                            />
                            Estoque
                        </div>
                        {activeTab === "products" && <ChevronRight size={18} />}
                    </button>

                    <button
                        onClick={() => setActiveTab("orders")}
                        className={`w-full flex items-center justify-between p-5 rounded-[24px] transition-all duration-300 group ${activeTab === "orders"
                            ? "bg-indigo-600 shadow-xl shadow-indigo-600/20"
                            : "hover:bg-zinc-600 text-zinc-400"
                            }`}
                    >
                        <div className="flex items-center gap-4 font-black text-sm uppercase tracking-tighter">
                            <Receipt
                                size={20}
                                className={activeTab === "orders" ? "text-white" : "text-zinc-500"}
                            />
                            Pedidos
                        </div>
                        {activeTab === "orders" && <ChevronRight size={18} />}
                    </button>
                </nav>

                <div className="p-8 border-t border-zinc-400">
                    <button
                        onClick={() => window.location.href = '/'}
                        className="w-full flex items-center gap-3 p-4 text-zinc-500 hover:text-white transition-colors font-black text-xs uppercase tracking-widest"
                    >
                        <LogOut size={18} /> Sair do Painel
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-10 lg:p-16 overflow-y-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
                    <div>
                        <h2 className="text-5xl font-black text-zinc-800 tracking-tighter uppercase mb-2">
                            {activeTab === "products" ? "Inventário" : "Pedidos"}
                        </h2>
                        <p className="text-zinc-500 font-bold text-lg">
                            {activeTab === "products"
                                ? "Gerencie seu catálogo de produtos e níveis de estoque."
                                : "Monitore e atualize o status das suas vendas em tempo real."}
                        </p>
                    </div>

                    {activeTab === "products" && (
                        <button
                            onClick={openCreateProductModal}
                            className="bg-zinc-700 text-white px-10 py-5 rounded-[24px] font-black text-xs hover:bg-indigo-600 transition shadow-2xl active:scale-95 uppercase tracking-[0.1em] flex items-center gap-3"
                        >
                            <Plus size={20} /> Adicionar Produto
                        </button>
                    )}
                </header>

                <div className="max-w-[1200px]">
                    {activeTab === "orders" && (
                        <div className="mb-8 bg-zinc-300/50 p-8 rounded-[32px] border border-zinc-300 shadow-sm animate-in fade-in slide-in-from-top-4">
                            <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-4">Filtrar Vendas</h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <input
                                    type="text"
                                    placeholder="Nome ou Email..."
                                    value={orderFilters.customer}
                                    onChange={(e) => {
                                        setOrderFilters(prev => ({ ...prev, customer: e.target.value }));
                                        setOPage(1);
                                    }}
                                    className="w-full px-4 py-3 bg-zinc-300/60 border border-zinc-400 rounded-2xl text-sm font-bold focus:bg-zinc-100 focus:ring-2 focus:ring-indigo-500 outline-none"
                                />

                                <select
                                    value={orderFilters.status}
                                    onChange={(e) => {
                                        setOrderFilters(prev => ({ ...prev, status: e.target.value }));
                                        setOPage(1);
                                    }}
                                    className="w-full px-4 py-3 bg-zinc-300/60 border border-zinc-400 rounded-2xl text-sm font-bold text-zinc-500 focus:bg-zinc-100 outline-none"
                                >
                                    <option value="">Todos os Status</option>
                                    <option value="PENDING">Pendentes</option>
                                    <option value="PAID">Pagos</option>
                                    <option value="SHIPPED">Enviados</option>
                                    <option value="DELIVERED">Entregues</option>
                                    <option value="CANCELLED">Cancelados</option>
                                </select>



                                <div className="flex flex-col sm:flex-row gap-4">
                                    <div className="w-full">
                                        <label className="text-ls font-semibold text-zinc-500 block mb-1">Data Mínima</label>
                                        <input
                                            type="date"
                                            value={orderFilters.startDate}
                                            onChange={(e) => {
                                                setOrderFilters(prev => ({ ...prev, startDate: e.target.value }));
                                                setOPage(1);
                                            }}
                                            className="w-full px-4 py-3 bg-zinc-300/60 border border-zinc-400 rounded-2.5xl text-sm font-bold text-zinc-500 focus:bg-zinc-100 outline-none"
                                        />
                                    </div>

                                    <div className="w-full">
                                        <label className="text-çs font-semibold text-zinc-500 block mb-1">Data Máxima</label>
                                        <input
                                            type="date"
                                            value={orderFilters.endDate}
                                            onChange={(e) => {
                                                setOrderFilters(prev => ({ ...prev, endDate: e.target.value }));
                                                setOPage(1);
                                            }}
                                            className="w-full px-4 py-3 bg-zinc-300/60 border border-zinc-400 rounded-2.5xl text-sm font-bold text-zinc-500 focus:bg-zinc-100 outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {(orderFilters.customer || orderFilters.status || orderFilters.startDate) && (
                                <button
                                    onClick={() => setOrderFilters({ customer: "", status: "", startDate: "", endDate: "" })}
                                    className="mt-4 text-[10px] font-black text-indigo-600 uppercase hover:underline"
                                >
                                    Limpar filtros de busca
                                </button>
                            )}
                        </div>
                    )}

                    {activeTab === "products" && (
                        <div className="mb-8 bg-zinc-300/50 p-6 rounded-[32px] border border-zinc-300 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-black text-zinc-400 uppercase tracking-widest">Filtrar Inventário</h3>
                                {(filters.search || filters.category) && (
                                    <button
                                        onClick={() => setFilters({ search: "", category: "", minPrice: "", maxPrice: "" })}
                                        className="text-[10px] font-black text-indigo-600 uppercase"
                                    >
                                        Limpar Filtros
                                    </button>
                                )}
                            </div>
                            <SearchBar
                                filters={filters}
                                onFilterChange={(newF) => {
                                    setFilters(prev => ({ ...prev, ...newF }));
                                    setPPage(1);
                                }}
                            />
                        </div>
                    )}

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