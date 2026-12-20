import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  LogOut,
  MapPin,
  Search,
  Users,
  UtensilsCrossed,
  Menu as MenuIcon,
  Home,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatNaira } from "@/lib/utils";
import type { AppRole, OrderStatus } from "@/types";

const ADMIN_STATUSES: OrderStatus[] = [
  "confirmed",
  "preparing",
  "ready",
  "out_for_delivery",
  "delivered",
];

const ALL_ROLES: AppRole[] = ["customer", "driver", "admin"];

export default function Admin() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const { orders, users, updateOrderStatus, assignDriver, toggleUserRole } =
    useData();
  const navigate = useNavigate();

  const [tab, setTab] = useState<"orders" | "users">("orders");
  const [userQuery, setUserQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      navigate("/", { replace: true });
    }
  }, [loading, user, isAdmin, navigate]);

  const drivers = useMemo(
    () => users.filter((u) => u.roles.includes("driver")),
    [users]
  );

  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.full_name.toLowerCase().includes(q) ||
        (u.email?.toLowerCase().includes(q) ?? false)
    );
  }, [users, userQuery]);

  if (loading || !user || !isAdmin) return null;

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Dark Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col transition-transform md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-6 flex items-center gap-3 border-b border-sidebar-border">
          <div className="w-9 h-9 rounded-xl bg-sidebar-primary text-sidebar-primary-foreground flex items-center justify-center">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <p className="font-display font-bold text-base">Admin</p>
            <p className="text-[11px] opacity-60">Batife Kitchen</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          <button
            onClick={() => {
              setTab("orders");
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
              tab === "orders"
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "hover:bg-sidebar-accent text-sidebar-foreground/80"
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            Orders
          </button>

          <Link
            to="/admin/menu"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-sidebar-accent text-sidebar-foreground/80 transition-colors"
          >
            <UtensilsCrossed className="w-4 h-4" />
            Menu
          </Link>

          <button
            onClick={() => {
              setTab("users");
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
              tab === "users"
                ? "bg-sidebar-primary text-sidebar-primary-foreground"
                : "hover:bg-sidebar-accent text-sidebar-foreground/80"
            }`}
          >
            <Users className="w-4 h-4" />
            Users
          </button>

          <Link
            to="/"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-sidebar-accent text-sidebar-foreground/60 transition-colors"
          >
            <Home className="w-4 h-4" />
            Storefront
          </Link>
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-sidebar-foreground/80 hover:bg-sidebar-accent transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-card px-6 flex items-center justify-between md:hidden">
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="p-2 rounded-lg hover:bg-secondary"
            aria-label="Toggle sidebar"
          >
            <MenuIcon className="w-5 h-5" />
          </button>
          <span className="font-display font-bold text-sm">Batife Admin</span>
          <div className="w-9" />
        </header>

        <main className="p-6 md:p-8 max-w-6xl w-full mx-auto space-y-6">
          {tab === "orders" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display font-bold text-2xl md:text-3xl">
                    Order Management
                  </h1>
                  <p className="text-xs text-muted-foreground mt-1">
                    {orders.length} total orders
                  </p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/admin/menu">Manage Menu →</Link>
                </Button>
              </div>

              {orders.length === 0 ? (
                <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
                  No orders yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-border bg-card p-5 shadow-soft space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5">
                            <h2 className="font-display font-bold text-base">
                              Order #{order.id.slice(0, 8).toUpperCase()}
                            </h2>
                            <Badge
                              variant={
                                order.payment_status === "paid"
                                  ? "accent"
                                  : "destructive"
                              }
                            >
                              Payment: {order.payment_status}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-primary" />
                            {order.delivery_address}
                          </p>
                          {order.delivery_lat && order.delivery_lng && (
                            <p className="text-[11px] font-mono text-muted-foreground">
                              📍 GPS: {order.delivery_lat.toFixed(4)},{" "}
                              {order.delivery_lng.toFixed(4)}
                            </p>
                          )}
                        </div>

                        <div className="text-right space-y-1">
                          <p className="font-display font-bold text-lg text-primary">
                            {formatNaira(order.total)}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {new Date(order.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      {order.order_items && order.order_items.length > 0 && (
                        <div className="rounded-xl bg-secondary/50 px-3.5 py-2.5 text-xs space-y-2">
                          {order.order_items.map((item) => (
                            <div key={item.id} className="space-y-0.5">
                              <div className="flex justify-between gap-2">
                                <span className="font-semibold">
                                  {item.quantity}× {item.name}
                                </span>
                                <span className="font-semibold">
                                  {formatNaira(item.unit_price * item.quantity)}
                                </span>
                              </div>
                              {item.special_instructions && (
                                <p className="text-[11px] text-muted-foreground pl-2">
                                  {item.special_instructions}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border/60">
                        {/* Assign Driver */}
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-muted-foreground">
                            Driver:
                          </span>
                          <select
                            value={order.driver_id ?? ""}
                            onChange={async (e) => {
                              const val = e.target.value || null;
                              await assignDriver(order.id, val);
                              toast.success(
                                val ? "Driver assigned" : "Driver unassigned"
                              );
                            }}
                            className="h-9 rounded-xl border border-input bg-background px-3 py-1 text-xs font-medium leading-normal focus:outline-none focus:ring-2 focus:ring-ring"
                          >
                            <option value="">Unassign Driver</option>
                            {drivers.map((d) => (
                              <option key={d.user_id} value={d.user_id}>
                                {d.full_name}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Clickable Status Pills */}
                        <div className="flex flex-wrap gap-1.5">
                          {ADMIN_STATUSES.map((st) => (
                            <button
                              key={st}
                              onClick={async () => {
                                await updateOrderStatus(order.id, st);
                                toast.success(`Status updated to ${st}`);
                              }}
                              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                                order.status === st
                                  ? "bg-primary text-primary-foreground shadow"
                                  : "bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
                              }`}
                            >
                              {st.replace(/_/g, " ")}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display font-bold text-2xl md:text-3xl">
                    User Management
                  </h1>
                  <p className="text-xs text-muted-foreground mt-1">
                    {users.length} total users
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <Input
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    placeholder="Search users by name..."
                    className="pl-10 bg-card"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredUsers.map((u) => (
                  <div
                    key={u.user_id}
                    className="rounded-2xl border border-border bg-card p-5 shadow-soft space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display font-bold text-sm">
                          {u.full_name}
                        </p>
                        {u.email && (
                          <p className="text-xs text-muted-foreground">
                            {u.email}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {u.roles.map((r) => (
                          <Badge
                            key={r}
                            variant={
                              r === "admin"
                                ? "default"
                                : r === "driver"
                                ? "accent"
                                : "secondary"
                            }
                          >
                            {r}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-border/60">
                      <span className="text-[11px] text-muted-foreground">
                        Toggle roles:
                      </span>
                      {ALL_ROLES.map((r) => {
                        const active = u.roles.includes(r);
                        return (
                          <button
                            key={r}
                            onClick={async () => {
                              await toggleUserRole(u.user_id, r);
                              toast.success(
                                `${active ? "Removed" : "Assigned"} ${r} role`
                              );
                            }}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border transition-colors ${
                              active
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border text-muted-foreground hover:bg-secondary"
                            }`}
                          >
                            {active ? `✓ ${r}` : `+ ${r}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
