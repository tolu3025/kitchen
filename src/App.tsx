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
              <Route path="/plate" element={<Cart />} />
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
            <Toaster
              position="top-right"
              toastOptions={{
                unstyled: true,
                classNames: {
                  toast:
                    "batife-toast w-full max-w-sm flex items-start gap-3 rounded-2xl border border-border bg-card/95 backdrop-blur-md px-4 py-3.5 text-foreground shadow-soft border-l-4 border-l-primary",
                  title: "font-display font-bold text-xs text-foreground leading-snug",
                  description:
                    "font-handwritten text-base text-muted-foreground leading-snug mt-0.5",
                  success: "!border-l-accent",
                  error: "!border-l-destructive",
                  warning: "!border-l-gold",
                  info: "!border-l-primary",
                  icon: "mt-0.5 text-primary shrink-0",
                  actionButton:
                    "rounded-xl bg-primary text-primary-foreground px-3 py-1.5 text-xs font-display font-semibold",
                  closeButton:
                    "rounded-full bg-secondary text-muted-foreground hover:text-foreground",
                },
              }}
            />
          </BrowserRouter>
        </CartProvider>
      </DataProvider>
    </AuthProvider>
  );
}
