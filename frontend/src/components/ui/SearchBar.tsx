import { Search, Tag, DollarSign, ChevronDown } from "lucide-react";
import type { ProductFilters } from "../../hooks/useProducts";

interface SearchBarProps {
    filters: ProductFilters;
    onFilterChange: (newFilters: Partial<ProductFilters>) => void;
}

const CATEGORIES = ["Eletrônicos", "Roupas", "Alimentos", "Casa", "Outros"];

export default function SearchBar({ filters, onFilterChange }: SearchBarProps) {
    return (
        <div className="w-full group">
            <div className="flex flex-col lg:flex-row gap-4">

                {/* Busca por Texto */}
                <div className="relative flex-[2]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                    <input
                        value={filters.search}
                        onChange={(e) => onFilterChange({ search: e.target.value })}
                        placeholder="O que você procura hoje?"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-[1.25rem] focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-400 text-sm shadow-sm"
                    />
                </div>

                {/* Filtro de Categoria */}
                <div className="relative flex-1 min-w-[220px]">
                    <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <select
                        value={filters.category}
                        onChange={(e) => onFilterChange({ category: e.target.value })}
                        className="w-full pl-11 pr-10 py-4 bg-slate-50 border border-slate-100 rounded-[1.25rem] focus:bg-white focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none appearance-none font-bold text-sm text-slate-600 cursor-pointer transition-all shadow-sm"
                    >
                        <option value="">Todas Categorias</option>
                        {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>

                {/* Filtros de Preço */}
                <div className="flex items-center p-1 bg-slate-100 rounded-[1.25rem] gap-1">
                    <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                        <input
                            type="number"
                            value={filters.minPrice}
                            onChange={(e) => onFilterChange({ minPrice: e.target.value })}
                            placeholder="Min"
                            className="w-24 pl-8 pr-3 py-3 bg-white border border-transparent rounded-[1rem] focus:ring-2 focus:ring-blue-500 outline-none text-xs font-bold text-slate-700 shadow-sm"
                        />
                    </div>

                    <span className="text-slate-400 px-1 font-black text-xs">/</span>

                    <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                        <input
                            type="number"
                            value={filters.maxPrice}
                            onChange={(e) => onFilterChange({ maxPrice: e.target.value })}
                            placeholder="Max"
                            className="w-24 pl-8 pr-3 py-3 bg-white border border-transparent rounded-[1rem] focus:ring-2 focus:ring-blue-500 outline-none text-xs font-bold text-slate-700 shadow-sm"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}