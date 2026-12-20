import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  UtensilsCrossed,
  LogOut,
  User,
  Shield,
  Truck,
  Menu as MenuIcon,
  X,
  ClipboardList,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Navbar() {
  const { totalPlates } = useCart();
  const { user, roles, isAdmin, isDriver, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement | null>(null);

  const isActive = (path: string) => location.pathname === path;

  useEffect(() => {
    setAccountOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    setAccountOpen(false);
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
            onClick={() => navigate("/plate")}
            aria-label="Your Plates & Tray"
            title="Your Plates & Tray"
          >
            <UtensilsCrossed className="w-5 h-5" />
            {totalPlates > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center shadow">
                {totalPlates}
              </span>
            )}
          </Button>

          {user ? (
            <div className="relative" ref={accountRef}>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setAccountOpen((o) => !o)}
                aria-label="My Account"
                title="My Account"
                className={`rounded-xl transition-colors ${
                  accountOpen
                    ? "border-primary bg-primary/10 text-primary"
                    : "hover:border-primary/60"
                }`}
              >
                <User className="w-5 h-5" />
              </Button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-border bg-card p-3 shadow-xl z-50 space-y-2 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-2.5 py-2 border-b border-border/70 space-y-1">
                    <p className="font-display font-bold text-xs truncate">
                      {user.fullName}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {user.email}
                    </p>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {roles.map((r) => (
                        <Badge
                          key={r}
                          variant={
                            r === "admin"
                              ? "default"
                              : r === "driver"
                              ? "accent"
                              : "secondary"
                          }
                          className="text-[10px] capitalize"
                        >
                          {r}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Link
                      to="/orders"
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold hover:bg-secondary transition-colors"
                    >
                      <ClipboardList className="w-4 h-4 text-primary" />
                      My Orders
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold hover:bg-secondary transition-colors"
                      >
                        <Shield className="w-4 h-4 text-primary" />
                        Admin Dashboard
                      </Link>
                    )}

                    {isDriver && (
                      <Link
                        to="/driver"
                        className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold hover:bg-secondary transition-colors"
                      >
                        <Truck className="w-4 h-4 text-accent" />
                        Driver Dashboard
                      </Link>
                    )}
                  </div>

                  <div className="pt-1.5 border-t border-border/70">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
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
          {!user && (
            <div className="pt-2 border-t border-border/50">
              <Button
                className="w-full"
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/auth");
                }}
              >
                Sign In
              </Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
