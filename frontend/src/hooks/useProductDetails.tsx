import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { productService } from "../services/productService";
import type { Product } from "../types/product";

export function useProductDetails() {
    const { id } = useParams<{ id: string }>(); // gets the id from the URL
    const [product, setProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;

        setIsLoading(true);
        productService.getById(id)
            .then(res => setProduct(res))
            .catch(() => setError("Produto não encontrado"))
            .finally(() => setIsLoading(false));
    }, [id]);

    return { product, isLoading, error };
}