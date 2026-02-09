import { Route, Routes } from "react-router-dom";
import { HomePage } from "../pages/HomePage";
import { ProductDetailsPage } from "../pages/ProductDetailsPage";
import Cart from "../pages/CartPage";
import Checkout from "../pages/CheckoutPage";
import { AdminPage } from "../pages/admin/AdminPage";
import { RegisterPage } from "../pages/auth/RegisterPage";
import { LoginPage } from "../pages/auth/LoginPage";
import { CompleteProfilePage } from "../pages/auth/CompleteProfilePage";
import { ProtectedRoute } from "../components/auth/ProtectedRoute";
import OrdersPage from "../pages/OrdersPage";


export function AppRouter() {
    return (
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/complete-profile" element={<CompleteProfilePage />} />
            <Route path="/product/:id" element={<ProductDetailsPage />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:orderId?" element={<OrdersPage />} />

            {/* Admin routes */}
            <Route element={<ProtectedRoute roleRequired="ADMIN" />}>
                <Route path="/admin" element={<AdminPage />} />
            </Route>
        </Routes>
    )
}
