export function ProductSkeleton() {
    return (
        <div className="bg-white border rounded-[1.5rem] p-3 flex flex-col h-full animate-pulse">
            <div className="w-full aspect-square rounded-lg bg-slate-200" />

            <div className="flex flex-col gap-2 mt-3 flex-1">
                <div className="h-3.5 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-200 rounded w-full" />
                <div className="h-3 bg-slate-200 rounded w-5/6" />

                <div className="mt-auto flex items-center justify-between pt-2">
                    <div className="h-4.5 bg-slate-200 rounded w-12" />
                    <div className="h-8 bg-slate-200 rounded w-9" />
                </div>
            </div>
        </div>
    )
}