import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
    page: number
    totalPages: number
    onPageChange: (page: number) => void
}

export default function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
    return (
        <div className="flex items-center justify-center gap-6 pt-12 pb-8">
            <button
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
                className="
                    group
                    flex items-center gap-2
                    px-5 py-3
                    rounded-2xl
                    bg-white
                    border border-slate-200
                    text-slate-600
                    font-bold text-sm
                    hover:border-blue-500 hover:text-blue-600
                    transition-all duration-300
                    disabled:opacity-30 disabled:hover:border-slate-200 disabled:hover:text-slate-600
                    disabled:cursor-not-allowed
                    shadow-sm active:scale-95
                "
            >
                <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                <span className="hidden sm:inline">Anterior</span>
            </button>

            <div className="flex items-center gap-2">
                <span className="flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-xl font-black shadow-lg shadow-blue-500/30">
                    {page}
                </span>
                <span className="text-slate-400 font-bold px-2">de</span>
                <span className="flex items-center justify-center w-10 h-10 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold">
                    {totalPages}
                </span>
            </div>

            <button
                onClick={() => onPageChange(page + 1)}
                disabled={page === totalPages}
                className="
                    group
                    flex items-center gap-2
                    px-5 py-3
                    rounded-2xl
                    bg-slate-950
                    text-white
                    font-bold text-sm
                    hover:bg-blue-600
                    transition-all duration-300
                    disabled:opacity-30 disabled:hover:bg-slate-900
                    disabled:cursor-not-allowed
                    shadow-lg shadow-slate-200
                    active:scale-95
                "
            >
                <span className="hidden sm:inline">Próxima</span>
                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
        </div>
    )
}