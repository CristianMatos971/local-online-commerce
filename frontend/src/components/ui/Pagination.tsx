type PaginationProps = {
    page: number
    totalPages: number
    onPageChange: (page: number) => void
}
export default function Pagination({
    page,
    totalPages,
    onPageChange
}: PaginationProps) {
    return (
        <div className="flex items-center justify-center gap-4 pt-6">
            <button
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
                className="
                    px-4 py-2
                    rounded-lg
                    border
                    text-sm
                    cursor-pointer
                    transition
                    hover:bg-slate-100
                    active:scale-95
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                    disabled:hover:bg-transparent
                "
            >
                Anterior
            </button>

            <span className="text-sm text-gray-600 select-none">
                Página <strong>{page}</strong> de {totalPages}
            </span>

            <button
                onClick={() => onPageChange(page + 1)}
                disabled={page === totalPages}
                className="
                    px-4 py-2
                    rounded-lg
                    bg-blue-600
                    text-white
                    text-sm
                    cursor-pointer
                    transition
                    hover:bg-blue-700
                    active:scale-95
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                    disabled:hover:bg-blue-600
                "
            >
                Próxima
            </button>
        </div>
    )
}
