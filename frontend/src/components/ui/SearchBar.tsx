import { useEffect, useRef, useState } from "react";
import { Search, Tag, DollarSign, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import type { Filters } from "../../hooks/useProducts";

interface SearchBarProps {
  filters: Filters;
  onFilterChange: (newFilters: Partial<Filters>) => void;
}

const CATEGORIES = ["Eletrônicos", "Roupas", "Alimentos", "Casa", "Outros"];

export default function SearchBar({ filters, onFilterChange }: SearchBarProps) {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsFiltersOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsFiltersOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const hasActiveFilters = Boolean(filters.category || filters.minPrice || filters.maxPrice);

  return (
    <div className="relative w-full" ref={panelRef}>
      <div className="flex flex-col sm:flex-row gap-3">

        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            placeholder="O que você procura hoje?"
            className="w-full pl-11 pr-4 py-3 bg-zinc-100 border border-zinc-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-400 outline-none transition-all font-medium text-zinc-700 placeholder:text-zinc-400 text-sm"
          />
        </div>

        <button
          type="button"
          onClick={() => setIsFiltersOpen((prev) => !prev)}
          className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border font-bold text-sm transition-all sm:w-auto w-full ${isFiltersOpen || hasActiveFilters
            ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-600/20"
            : "bg-zinc-100 text-zinc-700 border-zinc-300 hover:bg-white"
            }`}
        >
          <SlidersHorizontal size={16} />
          Filtrar
          {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-white/90" />}
        </button>

      </div>

      {isFiltersOpen && (
        <div className="absolute left-0 right-0 top-full z-20 mt-2 rounded-2xl border border-zinc-300 bg-white shadow-2xl shadow-slate-200/50 p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-zinc-400">Filtros avançados</p>
            <button
              type="button"
              onClick={() => setIsFiltersOpen(false)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
              aria-label="Fechar filtros"
            >
              <X size={16} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
              <select
                value={filters.category}
                onChange={(e) => onFilterChange({ category: e.target.value })}
                className="w-full pl-10 pr-8 py-3 bg-zinc-100 border border-zinc-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-400 outline-none appearance-none font-medium text-sm text-zinc-700 cursor-pointer transition-all"
              >
                <option value="">Todas Categorias</option>
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" size={15} />
            </div>

            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
              <input
                type="number"
                value={filters.minPrice}
                onChange={(e) => onFilterChange({ minPrice: e.target.value })}
                placeholder="Preço mínimo"
                className="w-full pl-10 pr-4 py-3 bg-zinc-100 border border-zinc-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-400/30 outline-none text-sm font-medium text-zinc-700"
              />
            </div>

            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) => onFilterChange({ maxPrice: e.target.value })}
                placeholder="Preço máximo"
                className="w-full pl-10 pr-4 py-3 bg-zinc-100 border border-zinc-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-400/30 outline-none text-sm font-medium text-zinc-700"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onFilterChange({ search: "", category: "", minPrice: "", maxPrice: "" })}
              className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline disabled:opacity-40"
              disabled={!filters.search && !hasActiveFilters}
            >
              Limpar filtros
            </button>
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-[0.18em]">
              Enter busca, filtros refinam
            </span>
          </div>
        </div>
      )}
    </div>
  );
}