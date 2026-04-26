import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "../services/api";
import type { Product } from "../types/Product";

export type Filters = {
  search: string;
  category: string;
  minPrice: string;
  maxPrice: string;
};

type ProductsApiResponse =
  | Product[]
  | { content?: Product[]; totalPages?: number; page?: number; number?: number };

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    search: "",
    category: "",
    minPrice: "",
    maxPrice: "",
  });

  const requestIdRef = useRef(0);

  const updateFilters = useCallback((next: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...next }));
    setPage(1);
  }, []);

  const fetchProducts = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(page - 1),
        size: "10",
        ...(filters.search ? { query: filters.search } : {}),
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.minPrice ? { minPrice: filters.minPrice } : {}),
        ...(filters.maxPrice ? { maxPrice: filters.maxPrice } : {}),
      });

      const data = await apiRequest<ProductsApiResponse>(`/api/products?${params.toString()}`);

      if (requestId !== requestIdRef.current) return;

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
          ? data.content
          : [];

      const safeList = list.filter((p) => p && (p.id || p.id) && p.name);

      setProducts(safeList);
      setTotalPages(
        !Array.isArray(data) && typeof data?.totalPages === "number" && data.totalPages > 0
          ? data.totalPages
          : 1
      );
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      console.error("Erro ao carregar produtos:", error);
      setProducts([]);
      setTotalPages(1);
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [page, filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { products, page, totalPages, isLoading, setPage, filters, updateFilters };
}