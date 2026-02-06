import { Route, Routes } from "react-router-dom";
import { HomePage } from "../pages/HomePage";
import { ProductDetailsPage } from "../pages/ProductDetailsPage";
import Cart from "../pages/CartPage";
import Checkout from "../pages/CheckoutPage";
import { AdminPage } from "../pages/admin/AdminPage";


export function AppRouter() {
    return (
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/product/:id" element={<ProductDetailsPage />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/admin" element={<AdminPage />} />

        </Routes>
    )
}
