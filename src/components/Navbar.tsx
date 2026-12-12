import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  UtensilsCrossed,
  LogOut,
  User,
  Shield,
  Truck,
  Menu as MenuIcon,
  X,
} from "lucide-react";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { totalItems } = useCart();
  const { user, isAdmin, isDriver, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 glass border-b border-border/50">
      <div className="container flex h-16 md:h-20 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-glow transition-transform group-hover:scale-105">
            <UtensilsCrossed className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <span className="font-display font-bold text-lg md:text-2xl tracking-tight">
            Batife Kitchen
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          <Link
            to="/"
            data-active={isActive("/")}
            className="link-underline text-foreground/90 hover:text-primary transition-colors"
          >
            Home
          </Link>
          <Link
            to="/menu"
            data-active={isActive("/menu")}
            className="link-underline text-foreground/90 hover:text-primary transition-colors"
          >
            Menu
          </Link>
          <Link
            to="/orders"
            data-active={isActive("/orders")}
            className="link-underline text-foreground/90 hover:text-primary transition-colors"
          >
            My Orders
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              data-active={location.pathname.startsWith("/admin")}
              className="link-underline inline-flex items-center gap-1.5 text-primary font-semibold"
            >
              <Shield className="w-4 h-4" />
              Admin
            </Link>
          )}
          {isDriver && (
            <Link
              to="/driver"
              data-active={isActive("/driver")}
              className="link-underline inline-flex items-center gap-1.5 text-accent font-semibold"
            >
              <Truck className="w-4 h-4" />
              Driver
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="icon"
            className="relative rounded-xl"
            onClick={() => navigate("/cart")}
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center shadow">
                {totalItems}
              </span>
            )}
          </Button>

          {user ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="hidden sm:inline-flex gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => navigate("/auth")}
              className="hidden sm:inline-flex gap-1.5 shadow-glow"
            >
              <User className="w-4 h-4" />
              Sign In
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border/50 bg-card px-6 py-4 space-y-3">
          <div className="flex flex-col gap-2.5 text-sm font-medium">
            <Link to="/" onClick={() => setMobileOpen(false)} className="py-1.5">
              Home
            </Link>
            <Link to="/menu" onClick={() => setMobileOpen(false)} className="py-1.5">
              Menu
            </Link>
            <Link to="/orders" onClick={() => setMobileOpen(false)} className="py-1.5">
              My Orders
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-primary font-semibold"
              >
                Admin Dashboard
              </Link>
            )}
            {isDriver && (
              <Link
                to="/driver"
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-accent font-semibold"
              >
                Driver Dashboard
              </Link>
            )}
          </div>
          <div className="pt-2 border-t border-border/50">
            {user ? (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setMobileOpen(false);
                  void handleSignOut();
                }}
              >
                <LogOut className="w-4 h-4" />
                Sign Out ({user.fullName})
              </Button>
            ) : (
              <Button
                className="w-full"
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/auth");
                }}
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
