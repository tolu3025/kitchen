import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import { DataProvider } from "@/contexts/DataContext";
import { DemoRoleBar } from "@/components/DemoRoleBar";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

import Home from "@/pages/Home";
import Menu from "@/pages/Menu";
import FoodDetail from "@/pages/FoodDetail";
import Auth from "@/pages/Auth";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import Orders from "@/pages/Orders";
import OrderConfirmation from "@/pages/OrderConfirmation";
import TrackOrder from "@/pages/TrackOrder";
import Admin from "@/pages/Admin";
import AdminMenu from "@/pages/AdminMenu";
import Driver from "@/pages/Driver";
import NotFound from "@/pages/NotFound";

export default function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <CartProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/menu/:id" element={<FoodDetail />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/order-confirmation" element={<OrderConfirmation />} />
              <Route path="/track/:orderId" element={<TrackOrder />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/admin/menu" element={<AdminMenu />} />
              <Route path="/driver" element={<Driver />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <DemoRoleBar />
            <Toaster position="top-right" richColors />
          </BrowserRouter>
        </CartProvider>
      </DataProvider>
    </AuthProvider>
  );
}
