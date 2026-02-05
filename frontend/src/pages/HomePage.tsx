import { useProducts } from "../hooks/useProducts"
import { ProductGrid } from "../components/product/ProductGrid"
import SearchBar from "../components/ui/SearchBar"
import Pagination from "../components/ui/Pagination"
import { Footer } from "../components/layout/Footer"
import { Navbar } from "../components/layout/Navbar"
import { ProductSkeleton } from "../components/product/ProductSkeleton"
import { Toaster } from "react-hot-toast"

export function HomePage() {
    const { products, meta, isLoading, setPage, setSearch, search } = useProducts();

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col">
            <Toaster />
            <Navbar />

            <main className="flex-1">
                <div className="max-w-7xl mx-auto px-4 py-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                        <h2 className="text-2xl font-bold text-gray-800">Produtos Disponíveis</h2>

                        {search && (
                            <button
                                onClick={() => setSearch("")}
                                className="text-sm text-blue-600 hover:underline w-fit"
                            >
                                Limpar pesquisa: "{search}"
                            </button>
                        )}
                    </div>

                    <section className="bg-white rounded-2xl shadow-sm p-4 md:p-6 flex flex-col gap-6">
                        <SearchBar onSearch={setSearch} value={search} />

                        {isLoading ? (
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                                {[...Array(10)].map((_, i) => <ProductSkeleton key={i} />)}
                            </div>
                        ) : (products?.length ?? 0) > 0 ? (
                            <>
                                <ProductGrid products={products} />
                                <Pagination
                                    page={meta?.page ?? 1}
                                    totalPages={meta?.totalPages ?? 1}
                                    onPageChange={setPage}
                                />
                            </>
                        ) : (
                            /* Empty State */
                            <div className="py-20 text-center">
                                <p className="text-gray-500 text-lg">Nenhum produto encontrado.</p>
                            </div>
                        )}
                    </section>
                </div>
            </main>
            <Footer />
        </div>
    )
}