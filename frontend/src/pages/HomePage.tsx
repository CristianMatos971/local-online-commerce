import { useProducts } from "../hooks/useProducts"
import { ProductGrid } from "../components/product/ProductGrid"
import SearchBar from "../components/ui/SearchBar"
import Pagination from "../components/ui/Pagination"
import { Footer } from "../components/layout/Footer"
import { Navbar } from "../components/layout/Navbar"
import { ProductSkeleton } from "../components/product/ProductSkeleton"
import { Toaster } from "react-hot-toast"

export function HomePage() {
    const { products, page, totalPages, isLoading, setPage, filters, updateFilters } = useProducts();

    const hasActiveFilters = filters.search || filters.category || filters.minPrice || filters.maxPrice;
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Toaster />
            <Navbar />

            <main className="flex-1">
                <div className="max-w-7xl mx-auto px-4 py-12">
                    <div className="mb-10 text-center md:text-left">
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Produtos Selecionados</h2>
                        <p className="text-slate-500 mt-1">Os melhores itens da nossa loja para você.</p>
                    </div>

                    <section className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 mb-12 border border-slate-100">
                        <SearchBar filters={filters} onFilterChange={updateFilters} />
                        {hasActiveFilters && (
                            <div className="mt-4 flex justify-end">
                                <button
                                    onClick={() => updateFilters({ search: "", category: "", minPrice: "", maxPrice: "" })}
                                    className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-all"
                                >
                                    Limpar Filtros
                                </button>
                            </div>
                        )}
                    </section>

                    {isLoading ? (
                        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
                            {[...Array(10)].map((_, i) => <ProductSkeleton key={i} />)}
                        </div>
                    ) : products?.length > 0 ? (
                        <div className="space-y-12">
                            <ProductGrid products={products} />
                            <div className="flex justify-center pb-12">
                                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
                            </div>
                        </div>
                    ) : (
                        <div className="py-32 text-center bg-white rounded-3xl border border-dashed border-slate-300">
                            <p className="text-slate-400 font-medium">Nenhum produto encontrado na sua busca.</p>
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    )
}