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
        <div className="min-h-screen bg-slate-100 flex flex-col">
            <Toaster />
            <Navbar />

            <main className="flex-1">
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                        <h2 className="text-2xl font-bold text-gray-800">Produtos Disponíveis</h2>
                    </div>

                    <section className="bg-white rounded-2xl shadow-sm p-4 md:p-6 flex flex-col gap-6">
                        <SearchBar
                            filters={filters}
                            onFilterChange={updateFilters}
                        />
                        {hasActiveFilters && (
                            <div className="mt-4 flex justify-end">
                                <button
                                    onClick={() => updateFilters({ search: "", category: "", minPrice: "", maxPrice: "" })}
                                    className="text-xs font-black text-blue-600 uppercase tracking-widest hover:text-blue-800 transition"
                                >
                                    Limpar todos os filtros
                                </button>
                            </div>
                        )}
                    </section>

                    {isLoading ? (
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                            {[...Array(10)].map((_, i) => <ProductSkeleton key={i} />)}
                        </div>
                    ) : (products?.length ?? 0) > 0 ? (
                        <>
                            <ProductGrid products={products} />
                            <Pagination
                                page={page ?? 1}
                                totalPages={totalPages ?? 1}
                                onPageChange={setPage}
                            />
                        </>
                    ) : (
                        /* Empty State */
                        <div className="py-20 text-center">
                            <p className="text-gray-500 text-lg">Nenhum produto encontrado.</p>
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    )
}