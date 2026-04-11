import { Search, Tag, DollarSign, ChevronDown } from "lucide-react";
import type { ProductFilters } from "../../hooks/useProducts";

interface SearchBarProps {
  filters: ProductFilters;
  onFilterChange: (newFilters: Partial<ProductFilters>) => void;
}

const CATEGORIES = ["Eletrônicos", "Roupas", "Alimentos", "Casa", "Outros"];

export default function SearchBar({ filters, onFilterChange }: SearchBarProps) {
  return (
    <div className="w-full">
      <div className="flex flex-col lg:flex-row gap-3">

        <div className="relative flex-[2]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            placeholder="O que você procura hoje?"
            className="w-full pl-11 pr-4 py-3 bg-zinc-100 border border-zinc-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-400/30 focus:border-indigo-400 outline-none transition-all font-medium text-zinc-700 placeholder:text-zinc-400 text-sm"
          />
        </div>

        <div className="relative flex-1 min-w-[200px]">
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

        <div className="flex items-center gap-2 bg-zinc-300/60 border border-zinc-300 rounded-xl px-3 py-1">
          <div className="relative">
            <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 text-zinc-400" size={13} />
            <input
              type="number"
              value={filters.minPrice}
              onChange={(e) => onFilterChange({ minPrice: e.target.value })}
              placeholder="Min"
              className="w-20 pl-6 pr-2 py-2 bg-white border border-zinc-300 rounded-lg focus:ring-2 focus:ring-indigo-400/30 outline-none text-xs font-medium text-zinc-700"
            />
          </div>
          <span className="text-zinc-300 font-light text-sm">—</span>
          <div className="relative">
            <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 text-zinc-400" size={13} />
            <input
              type="number"
              value={filters.maxPrice}
              onChange={(e) => onFilterChange({ maxPrice: e.target.value })}
              placeholder="Max"
              className="w-20 pl-6 pr-2 py-2 bg-white border border-zinc-300 rounded-lg focus:ring-2 focus:ring-indigo-400/30 outline-none text-xs font-medium text-zinc-700"
            />
          </div>
        </div>

      </div>
    </div>
  );
}