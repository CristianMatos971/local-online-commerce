import { useState, useEffect, useCallback } from "react";
import { adminService } from "../services/adminService";
import type { Order } from "../types/Order";
import toast from "react-hot-toast";

export function useAdminOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    const [orderFilters, setOrderFilters] = useState({
        customer: "", // Name/email
        status: "",
        startDate: "",
        endDate: ""
    });

    // This is used to debounce filter changes - 500 ms to avoid excessive API calls and database load
    const [debouncedFilters, setDebouncedFilters] = useState(orderFilters);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedFilters(orderFilters);
            setPage(1);
        }, 500);

        return () => clearTimeout(handler);
    }, [orderFilters]);


    const fetchOrders = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await adminService.getAllOrders(
                page - 1,
                10,
                debouncedFilters.customer,
                debouncedFilters.status,
                debouncedFilters.startDate,
                debouncedFilters.endDate
            );

            setOrders(response.content || []);
            setTotalPages(response.totalPages || 0);
        } catch (error) {
            toast.error("Erro ao carregar pedidos.");
            setOrders([]);
        } finally {
            setIsLoading(false);
        }
    }, [page, debouncedFilters]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const updateStatus = async (orderId: string, newStatus: string) => {
        try {
            await adminService.updateOrderStatus(orderId, newStatus);
            toast.success("Status atualizado!");
            fetchOrders();
        } catch (error: any) {
            // Our api.ts handles 401/403, here we catch business logic errors
            toast.error(error.message || "Falha ao atualizar status.");
        }
    };

    const deleteOrder = async (id: string) => {
        if (!window.confirm("Deseja cancelar este pedido? O estoque será restaurado.")) return;

        try {
            await adminService.deleteOrder(id);
            toast.success("Pedido cancelado com sucesso!");

            // Handle page empty state after deletion
            if (orders.length === 1 && page > 1) {
                setPage(prev => prev - 1);
            } else {
                fetchOrders();
            }
        } catch (error: any) {
            toast.error(error.message || "Erro ao cancelar pedido.");
        }
    };

    return {
        orders,
        page,
        totalPages,
        isLoading,
        setPage,
        orderFilters,
        setOrderFilters,
        updateStatus,
        deleteOrder,
        refresh: fetchOrders
    };
}