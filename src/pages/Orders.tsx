import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin, Package, ArrowRight, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { formatNaira } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; variant: "default" | "secondary" | "accent" | "gold" | "destructive" }
> = {
  pending: { label: "Pending", variant: "secondary" },
  confirmed: { label: "Confirmed", variant: "gold" },
  preparing: { label: "Preparing", variant: "gold" },
  ready: { label: "Ready", variant: "accent" },
  out_for_delivery: { label: "Out for Delivery", variant: "default" },
  delivered: { label: "Delivered", variant: "accent" },
  cancelled: { label: "Cancelled", variant: "destructive" },
};

export default function Orders() {
  const { user, loading } = useAuth();
  const { orders, markOrderPaid } = useData();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth", { replace: true });
    }
  }, [loading, user, navigate]);

  if (loading || !user) return null;

  const myOrders = orders.filter(
    (o) => o.customer_id === user.id || user.id.startsWith("demo-")
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="container py-10 flex-1 max-w-4xl">
        <div className="mb-8">
          <h1 className="font-display font-bold text-2xl md:text-3xl">
            My Orders
          </h1>
          <p className="font-handwritten text-xl text-muted-foreground mt-1">
            Track your order history
          </p>
        </div>

        {myOrders.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
              <Package className="w-8 h-8" />
            </div>
            <h2 className="font-display font-bold text-xl">No orders yet</h2>
            <p className="font-handwritten text-xl text-muted-foreground">
              Your delicious order history will appear right here
            </p>
            <Button asChild className="shadow-glow">
              <Link to="/menu">Browse Menu</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {myOrders.map((order) => {
              const badge = STATUS_BADGE[order.status] ?? STATUS_BADGE.pending;
              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-soft space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-display font-bold text-sm md:text-base">
                        Order #{order.id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                      <Badge
                        variant={
                          order.payment_status === "paid"
                            ? "accent"
                            : "destructive"
                        }
                      >
                        {order.payment_status === "paid" ? "Paid" : "Unpaid"}
                      </Badge>
                    </div>
                  </div>

                  {order.order_items && order.order_items.length > 0 && (
                    <div className="text-xs text-muted-foreground space-y-2">
                      {order.order_items.map((item) => (
                        <div key={item.id} className="space-y-0.5">
                          <p className="font-semibold text-foreground">
                            {item.quantity}× {item.name} —{" "}
                            {formatNaira(item.unit_price * item.quantity)}
                          </p>
                          {item.special_instructions && (
                            <p className="text-[11px] text-muted-foreground pl-3">
                              {item.special_instructions}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/60">
                    <div className="space-y-0.5">
                      <p className="text-xs text-muted-foreground inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-primary" />
                        {order.delivery_address}
                      </p>
                      <p className="font-display font-bold text-primary text-sm">
                        {formatNaira(order.total)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {order.payment_status !== "paid" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={async () => {
                            await markOrderPaid(order.id);
                            toast.success("Payment completed!");
                          }}
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Retry Payment
                        </Button>
                      )}
                      <Button size="sm" asChild>
                        <Link to={`/track/${order.id}`}>
                          Track Order
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
