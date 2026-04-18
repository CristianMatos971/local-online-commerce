import { useProducts } from "../hooks/useProducts"
import { ProductGrid } from "../components/product/ProductGrid"
import SearchBar from "../components/ui/SearchBar"
import Pagination from "../components/ui/Pagination"
import { Footer } from "../components/layout/Footer"
import { Navbar } from "../components/layout/Navbar"
import { ProductSkeleton } from "../components/product/ProductSkeleton"
import { Toaster } from "react-hot-toast"
import { useMemo } from "react"

export function HomePage() {
  const { products, page, totalPages, isLoading, setPage, filters, updateFilters } = useProducts();

  const hasActiveFilters = filters.search || filters.category || filters.minPrice || filters.maxPrice;

  const safeProducts = useMemo(() => {
    if (!Array.isArray(products)) return [];
    return products.filter((p) => p && (p.id ?? p.id) && p.name);
  }, [products]);

  return (
    <div className="min-h-screen bg-zinc-200 flex flex-col font-sans">
      <Toaster />
      <Navbar />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 py-10">

          <div className="mb-8 text-center md:text-left">
            <h2 className="text-3xl font-black text-zinc-700 tracking-tight">
              Produtos Selecionados
            </h2>
            <p className="text-zinc-400 mt-1 text-sm">
              Os melhores itens da nossa loja para você.
            </p>
          </div>

          <section className="bg-zinc-300/50 rounded-2xl p-5 mb-10 border border-zinc-300/60">
            <SearchBar filters={filters} onFilterChange={updateFilters} />
            {hasActiveFilters && (
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => updateFilters({ search: "", category: "", minPrice: "", maxPrice: "" })}
                  className="text-[10px] font-black text-indigo-500 uppercase tracking-widest hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-all"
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
          ) : safeProducts.length > 0 ? (
            <div className="space-y-10">
              <ProductGrid products={safeProducts} />
              <div className="flex justify-center pb-10">
                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            </div>
          ) : (
            <div className="py-32 text-center bg-zinc-300/50 rounded-2xl border border-dashed border-zinc-300">
              <p className="text-zinc-400 font-medium text-sm">
                Nenhum produto encontrado na sua busca.
              </p>
            </div>
          )}

        </div>
      </main>
      <Footer />
    </div>
  )
}