import type { PaginationMeta } from "./Pagination"

export type PaginatedResponse<T> = {
    data: T[]
    meta: PaginationMeta
}
