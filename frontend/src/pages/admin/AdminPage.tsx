import { useState } from "react";
import { useProducts } from "../../hooks/useProducts";
import toast, { Toaster } from "react-hot-toast";
import Pagination from "../../components/ui/Pagination";
import { ProductFormModal } from "../../components/product/ProductFormModal";
import type { Product } from "../../types/Product";
import { adminService } from "../../services/adminService";

type AdminTab = "products" | "orders";

export function AdminPage() {
    const [activeTab, setActiveTab] = useState<AdminTab>("products");
    const { products, meta, isLoading, setPage, refresh } = useProducts();

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    // Handle opening modal for creation
    const handleCreate = () => {
        setSelectedProduct(null);
        setIsModalOpen(true);
    };

    // Handle opening modal for editing
    const handleEdit = (product: Product) => {
        setSelectedProduct(product);
        setIsModalOpen(true);
    };

    const handleRefresh = () => {
        refresh();
    };

    const handleDelete = async (id: string) => {
        if (window.confirm("Você tem certeza que deseja deletar o produto?")) {
            try {
                await adminService.deleteProduct(id);
                toast.success("Produto deletado!");
                handleRefresh(); // Update the table
            } catch (error) {
                toast.error("Erro ao deletar.");
            }
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">
            <Toaster />

            {/* Product CRUD Modal */}
            <ProductFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                productToEdit={selectedProduct}
                onSuccess={handleRefresh}
            />

            {/* Sidebar Desktop */}
            <aside className="hidden md:flex w-64 bg-slate-900 text-white flex-col">
                <a href="/">
                    <div className="p-6 font-bold text-xl border-b border-slate-800">LocalAdmin</div>
                </a>
                <nav className="flex-1 p-4 flex flex-col gap-2">
                    <button
                        onClick={() => setActiveTab("products")}
                        className={`p-3 rounded-lg text-left transition ${activeTab === "products" ? "bg-blue-600" : "hover:bg-slate-800"}`}
                    >
                        📦 Produtos
                    </button>
                    <button
                        onClick={() => setActiveTab("orders")}
                        className={`p-3 rounded-lg text-left transition ${activeTab === "orders" ? "bg-blue-600" : "hover:bg-slate-800"}`}
                    >
                        📑 Pedidos
                    </button>
                </nav>
            </aside>

            <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                {/* Mobile Header */}
                <header className="flex md:hidden justify-between items-center mb-6">
                    <h1 className="font-bold text-xl">LocalAdmin</h1>
                    <select
                        onChange={(e) => setActiveTab(e.target.value as AdminTab)}
                        className="bg-white border p-2 rounded outline-none"
                    >
                        <option value="products">Produtos</option>
                        <option value="orders">Pedidos</option>
                    </select>
                </header>

                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold text-slate-800">
                        {activeTab === "products" ? "Administração de Produtos" : "Admnistração de Pedidos"}
                    </h2>
                    {activeTab === "products" && (
                        <button
                            onClick={handleCreate}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-200"
                        >
                            + Novo Produto
                        </button>
                    )}
                </div>

                {activeTab === "products" && (
                    <div className="flex flex-col gap-4">
                        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-100">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-slate-50 border-b">
                                        <tr>
                                            <th className="p-4 font-semibold text-slate-600">Produto</th>
                                            <th className="p-4 font-semibold text-slate-600 hidden sm:table-cell">Categoria</th>
                                            <th className="p-4 font-semibold text-slate-600">Preço</th>
                                            <th className="p-4 font-semibold text-slate-600 text-right">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {isLoading ? (
                                            <tr><td colSpan={4} className="p-10 text-center text-slate-400">Carregando Produtos...</td></tr>
                                        ) : products.map(p => (
                                            <tr key={p.id} className="border-b hover:bg-slate-50 transition">
                                                <td className="p-4 flex items-center gap-3">
                                                    <img src={p.imageUrls[0]} alt="" className="w-10 h-10 rounded object-cover bg-slate-100" />
                                                    <div>
                                                        <p className="font-medium text-slate-800">{p.name}</p>
                                                        <p className="text-xs text-slate-400">Estoque: {p.stock}</p>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-slate-600 hidden sm:table-cell">
                                                    <span className="bg-slate-100 px-2 py-1 rounded text-xs">{p.category || "Geral"}</span>
                                                </td>
                                                <td className="p-4 text-slate-600 font-medium">R$ {p.price.toFixed(2)}</td>
                                                <td className="p-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => handleEdit(p)} className="text-blue-600 hover:bg-blue-50 px-3 py-1 rounded transition">Edit</button>
                                                        <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:bg-red-50 px-3 py-1 rounded transition">Delete</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {!isLoading && products.length === 0 && (
                                <div className="p-10 text-center text-gray-500">Nenhum Produto encontrado.</div>
                            )}
                        </div>

                        {/* Pagination Section */}
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                            <Pagination
                                page={meta?.page ?? 1}
                                totalPages={meta?.totalPages ?? 1}
                                onPageChange={setPage}
                            />
                        </div>
                    </div>
                )}

                {activeTab === "orders" && (
                    <div className="grid gap-4">
                        {/* Mock orders list */}
                        <p className="text-slate-500 italic">Manipulação de pedidos ainda a ser desenvolvida...</p>
                    </div>
                )}
            </main>
        </div>
    );
}