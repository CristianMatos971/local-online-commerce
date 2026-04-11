// src/contexts/CartContext.tsx
import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Product } from '../types/product';
import toast from 'react-hot-toast';

interface CartItem extends Product {
    quantity: number;
}

interface CartContextData {
    cart: CartItem[];
    addToCart: (product: Product, quantity: number) => void;
    removeFromCart: (productId: string) => void;
    updateQuantity: (productId: string, quantity: number) => void;
    clearCart: () => void;
    cartTotalPrice: number;
    cartTotalItems: number;
}

const CartContext = createContext<CartContextData>({} as CartContextData);

export function CartProvider({ children }: { children: ReactNode }) {
    const [cart, setCart] = useState<CartItem[]>(() => {
        const storagedCart = localStorage.getItem('@LocalCommerce:cart');
        return storagedCart ? JSON.parse(storagedCart) : [];
    });

    useEffect(() => {
        localStorage.setItem('@LocalCommerce:cart', JSON.stringify(cart));
    }, [cart]);

    const addToCart = (product: Product, quantity: number) => {
        setCart(prevCart => {
            const productExists = prevCart.find(item => item.id === product.id);
            if (productExists) {
                return prevCart.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
                        : item
                );
            }
            return [...prevCart, { ...product, quantity: Math.min(quantity, product.stock) }];
        });
    };

    const removeFromCart = (productId: string) => {
        setCart(prevCart => prevCart.filter(item => item.id !== productId));
    };

    const updateQuantity = (productId: string, quantity: number) => {
        setCart(prevCart => prevCart.map(item => {
            if (item.id === productId) {
                const validatedQuantity = Math.max(1, Math.min(quantity, item.stock));

                if (quantity > item.stock) {
                    toast.error(`Desculpe, temos apenas ${item.stock} unidades em estoque.`);
                }

                return { ...item, quantity: validatedQuantity };
            }
            return item;
        }));
    };
    const clearCart = () => setCart([]);

    const cartTotalPrice = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const cartTotalItems = cart.reduce((acc, item) => acc + item.quantity, 0);


    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartTotalPrice, cartTotalItems }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);