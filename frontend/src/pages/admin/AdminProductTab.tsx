import { Edit3, Trash2, Package } from "lucide-react";
import type { Product } from "../../types/product";
import Pagination from "../../components/ui/Pagination";

interface Props {
    products: Product[];
    page: number;
    totalPages: number;
    onPageChange: (p: number) => void;
    onEdit: (p: Product) => void;
    onDelete: (id: string) => void;
    isLoading: boolean;
}

export function AdminProductTab({ products, page, totalPages, onPageChange, onEdit, onDelete, isLoading }: Props) {
    return (
        <div className="flex flex-col gap-6 animate-in fade-in duration-500">
            <div className="bg-zinc-300/50 rounded-[32px] shadow-sm border border-zinc-300 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-zinc-300/60 border-b border-zinc-300">
                            <tr className="text-zinc-400 font-black text-[10px] uppercase tracking-[0.2em]">
                                <th className="p-6">Produto</th>
                                <th className="p-6">Categoria</th>
                                <th className="p-6">Preço</th>
                                <th className="p-6">Estoque</th>
                                <th className="p-6 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-300">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="p-20 text-center text-zinc-400 font-bold uppercase tracking-widest text-xs">
                                        Carregando Inventário...
                                    </td>
                                </tr>
                            ) : products.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-20 text-center text-zinc-400 font-bold uppercase tracking-widest text-xs">
                                        Nenhum produto encontrado.
                                    </td>
                                </tr>
                            ) : (
                                products.map(product => (
                                    <tr key={product.id} className="hover:bg-zinc-300/60 transition-colors">
                                        <td className="p-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl bg-zinc-300/50 overflow-hidden flex-shrink-0 border border-zinc-300 flex items-center justify-center">
                                                    {product.imageUrls && product.imageUrls.length > 0 ? (
                                                        <img
                                                            src={product.imageUrls[0]}
                                                            alt={product.name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <Package size={20} className="text-zinc-400" />
                                                    )}
                                                </div>
                                                <span className="font-black text-zinc-700 text-sm">{product.name}</span>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase">
                                                {product.category || "Sem Categoria"}
                                            </span>
                                        </td>
                                        <td className="p-6 font-bold text-zinc-800 text-sm">
                                            R$ {(product.price || 0).toFixed(2)}
                                        </td>
                                        <td className="p-6">
                                            <span className={`font-bold text-sm ${product.stock < 5 ? 'text-red-500' : 'text-zinc-500'}`}>
                                                {product.stock ?? 0} un
                                            </span>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => onEdit(product)}
                                                    className="p-2.5 hover:bg-indigo-50 text-indigo-600 rounded-xl transition-all"
                                                    title="Editar"
                                                >
                                                    <Edit3 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => onDelete(product.id)}
                                                    className="p-2.5 hover:bg-red-50 text-red-500 rounded-xl transition-all"
                                                    title="Excluir"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            {/* Pagination remains visible if there are multiple pages */}
            {totalPages > 0 && (
                <div className="bg-zinc-300/50 p-6 rounded-[24px] border border-zinc-300 flex justify-center shadow-sm">
                    <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
                </div>
            )}
        </div>
    );
}