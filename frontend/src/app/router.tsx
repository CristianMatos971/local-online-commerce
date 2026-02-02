import { Route, Routes } from "react-router-dom";
import { Home } from "../pages/HomePage";
import Cart from "../pages/CartPage";
import Checkout from "../pages/CheckoutPage";
import AdminLayout from "../pages/admin/AdminLayout";
import AdminProducts from "../pages/admin/AdminProductsPage";

export function AppRouter() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />

            <Route path="/admin" element={<AdminLayout />}>
                <Route path="products" element={<AdminProducts />} />
            </Route>
        </Routes>
    )
}
