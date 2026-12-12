import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  LogOut,
  MapPin,
  Navigation,
  Phone,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { LiveDeliveryMap } from "@/components/LiveDeliveryMap";
import { Button } from "@/components/ui/button";
import { KITCHEN_LOCATION, type Order } from "@/types";
import { formatNaira } from "@/lib/utils";

export default function Driver() {
  const { user, isDriver, loading, signOut } = useAuth();
  const { orders, refreshOrders, claimOrder, updateOrderStatus } = useData();
  const navigate = useNavigate();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isDriver)) {
      navigate("/", { replace: true });
    }
  }, [loading, user, isDriver, navigate]);

  if (loading || !user || !isDriver) return null;

  const activeOrders = orders.filter(
    (o) =>
      o.status !== "delivered" &&
      o.status !== "cancelled" &&
      (o.driver_id === null || o.driver_id === user.id)
  );

  const getDriverBadge = (order: Order) => {
    if (order.driver_id === null) {
      return {
        label: "Available",
        className: "bg-gold/25 text-gold-foreground border-gold/40",
      };
    }
    if (order.status === "out_for_delivery") {
      return {
        label: "Delivering",
        className: "bg-primary text-primary-foreground border-transparent",
      };
    }
    return {
      label: "Ready",
      className: "bg-accent text-accent-foreground border-transparent",
    };
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshOrders();
    setRefreshing(false);
    toast.success("Orders refreshed");
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-40 glass border-b border-border/50">
        <div className="container h-16 flex items-center justify-between gap-3">
          <h1 className="font-display font-bold text-lg md:text-xl">
            🚚 Driver Dashboard
          </h1>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button size="sm" variant="ghost" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-6 max-w-4xl space-y-5 flex-1">
        {/* Pickup Banner */}
        <div className="rounded-2xl border border-primary/25 bg-primary/10 px-4 py-3.5 flex items-center gap-3 text-xs md:text-sm">
          <span className="text-lg">🍳</span>
          <div>
            <span className="font-bold text-primary">Pickup: </span>
            <span className="text-foreground">{KITCHEN_LOCATION.address}</span>
          </div>
        </div>

        {activeOrders.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-12 text-center space-y-2">
            <p className="font-display font-bold text-lg">
              No active deliveries right now
            </p>
            <p className="font-handwritten text-xl text-muted-foreground">
              Tap Refresh to check for newly ready orders
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeOrders.map((order) => {
              const badge = getDriverBadge(order);
              const expanded = expandedId === order.id;
              const destLat = order.delivery_lat ?? KITCHEN_LOCATION.lat + 0.006;
              const destLng = order.delivery_lng ?? KITCHEN_LOCATION.lng + 0.008;
              const navUrl = `https://www.google.com/maps/dir/?api=1&origin=${KITCHEN_LOCATION.lat},${KITCHEN_LOCATION.lng}&destination=${destLat},${destLng}`;

              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-border bg-card shadow-soft overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(expanded ? null : order.id)
                    }
                    className="w-full p-5 text-left space-y-3 hover:bg-secondary/30 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-display font-bold text-base">
                          Order #{order.id.slice(0, 8).toUpperCase()}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-primary text-sm">
                          {formatNaira(order.total)}
                        </span>
                        {expanded ? (
                          <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl bg-secondary/60 px-3.5 py-2.5 text-xs flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{order.delivery_address}</span>
                    </div>
                  </button>

                  {expanded && (
                    <div className="px-5 pb-5 space-y-4 border-t border-border/60 pt-4">
                      <LiveDeliveryMap
                        orderId={order.id}
                        customerLat={order.delivery_lat}
                        customerLng={order.delivery_lng}
                        customerAddress={order.delivery_address}
                        variant="driver"
                        className="h-[320px]"
                      />

                      <div className="flex flex-wrap gap-2.5">
                        <Button variant="outline" className="flex-1" asChild>
                          <a href={`tel:${order.customer_phone}`}>
                            <Phone className="w-4 h-4" />
                            Call Customer ({order.customer_phone})
                          </a>
                        </Button>

                        {order.driver_id === null && (
                          <Button
                            className="flex-1 shadow-glow"
                            onClick={async () => {
                              await claimOrder(order.id, user.id);
                              toast.success("Order claimed!");
                            }}
                          >
                            Claim Order
                          </Button>
                        )}

                        {order.driver_id === user.id &&
                          order.status !== "out_for_delivery" && (
                            <Button
                              variant="accent"
                              className="flex-1"
                              onClick={async () => {
                                await updateOrderStatus(
                                  order.id,
                                  "out_for_delivery"
                                );
                                toast.success("Delivery started!");
                              }}
                            >
                              Start Delivery
                            </Button>
                          )}

                        {order.driver_id === user.id &&
                          order.status === "out_for_delivery" && (
                            <>
                              <Button variant="outline" asChild>
                                <a
                                  href={navUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  <Navigation className="w-4 h-4" />
                                  Navigate
                                </a>
                              </Button>
                              <Button
                                variant="accent"
                                className="flex-1"
                                onClick={async () => {
                                  await updateOrderStatus(
                                    order.id,
                                    "delivered"
                                  );
                                  toast.success("Order marked as delivered!");
                                }}
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                Delivered
                              </Button>
                            </>
                          )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
