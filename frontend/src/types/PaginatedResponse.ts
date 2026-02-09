/**
 * Matches Spring Data Page JSON structure
 */
export type PaginatedResponse<T> = {
    content: T[];              // The actual list of items (Product, Order, etc.)
    totalElements: number;     // Total items in database
    totalPages: number;        // Total pages based on size
    size: number;              // Items per page
    number: number;            // Current page (0-indexed)
    last: boolean;             // Is it the last page?
    first: boolean;            // Is it the first page?
    empty: boolean;            // Is the content empty?
};
