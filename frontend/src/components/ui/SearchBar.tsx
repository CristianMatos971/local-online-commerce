import { Search, Tag, DollarSign } from "lucide-react";
import type { ProductFilters } from "../../hooks/useProducts";

interface SearchBarProps {
    filters: ProductFilters;
    onFilterChange: (newFilters: Partial<ProductFilters>) => void;
}

const CATEGORIES = ["Eletrônicos", "Roupas", "Alimentos", "Casa", "Outros"];

export default function SearchBar({ filters, onFilterChange }: SearchBarProps) {
    return (
        <div className="flex flex-col gap-4 w-full">
            <div className="flex flex-col lg:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        value={filters.search}
                        onChange={(e) => onFilterChange({ search: e.target.value })}
                        placeholder="O que você procura?"
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium text-sm"
                    />
                </div>

                <div className="relative min-w-[200px]">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <select
                        value={filters.category}
                        onChange={(e) => onFilterChange({ category: e.target.value })}
                        className="w-full pl-10 pr-8 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none font-medium text-sm text-slate-600"
                    >
                        <option value="">Todas Categorias</option>
                        {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative w-28">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                        <input
                            type="number"
                            value={filters.minPrice}
                            onChange={(e) => onFilterChange({ minPrice: e.target.value })}
                            placeholder="Min"
                            className="w-full pl-8 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        />
                    </div>
                    <span className="text-slate-300 font-bold">/</span>
                    <div className="relative w-28">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                        <input
                            type="number"
                            value={filters.maxPrice}
                            onChange={(e) => onFilterChange({ maxPrice: e.target.value })}
                            placeholder="Max"
                            className="w-full pl-8 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}