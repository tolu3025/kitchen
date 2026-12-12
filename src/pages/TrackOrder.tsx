import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, MapPin, Phone, XCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { LiveDeliveryMap } from "@/components/LiveDeliveryMap";
import { Button } from "@/components/ui/button";
import { useData } from "@/contexts/DataContext";
import { ORDER_STATUS_STEPS } from "@/types";
import { formatNaira } from "@/lib/utils";

export default function TrackOrder() {
  const { orderId } = useParams<{ orderId: string }>();
  const { orders } = useData();
  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="container py-20 text-center space-y-4">
          <h1 className="font-display font-bold text-2xl">Order Not Found</h1>
          <p className="text-sm text-muted-foreground">
            We couldn&apos;t locate that order ID.
          </p>
          <Button asChild>
            <Link to="/orders">Back to My Orders</Link>
          </Button>
        </main>
      </div>
    );
  }

  const currentIdx = ORDER_STATUS_STEPS.findIndex((s) => s.key === order.status);
  const currentStep = ORDER_STATUS_STEPS[currentIdx] ?? ORDER_STATUS_STEPS[0];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="container py-10 flex-1 max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Button variant="ghost" size="sm" asChild className="-ml-3 mb-2">
              <Link to="/orders">
                <ArrowLeft className="w-4 h-4" />
                Back to Orders
              </Link>
            </Button>
            <h1 className="font-display font-bold text-2xl md:text-3xl">
              Order #{order.id.slice(0, 8).toUpperCase()}
            </h1>
          </div>
          <span className="font-display font-bold text-xl text-primary">
            {formatNaira(order.total)}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Left Card: Order Status Stepper */}
          <div className="rounded-3xl border border-border bg-card p-6 md:p-8 shadow-soft space-y-6">
            <h2 className="font-display font-bold text-lg">Order Status</h2>

            {order.status === "cancelled" ? (
              <div className="rounded-2xl bg-destructive/10 p-6 text-center space-y-2">
                <XCircle className="w-10 h-10 text-destructive mx-auto" />
                <p className="font-display font-bold text-destructive">
                  Order Cancelled
                </p>
                <p className="text-xs text-muted-foreground">
                  Please contact Batife Kitchen if you need assistance.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {ORDER_STATUS_STEPS.map((step, index) => {
                  const completed = index <= currentIdx;
                  const active = index === currentIdx;
                  return (
                    <div key={step.key} className="flex items-start gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            completed
                              ? "bg-primary text-primary-foreground shadow-glow"
                              : "bg-secondary text-muted-foreground"
                          } ${active ? "ring-4 ring-primary/25" : ""}`}
                        >
                          {completed ? <Check className="w-4 h-4" /> : index + 1}
                        </div>
                        {index < ORDER_STATUS_STEPS.length - 1 && (
                          <div
                            className={`w-0.5 h-8 mt-1 ${
                              index < currentIdx ? "bg-primary" : "bg-border"
                            }`}
                          />
                        )}
                      </div>
                      <div className="pt-1">
                        <p
                          className={`font-display font-bold text-sm ${
                            completed ? "text-foreground" : "text-muted-foreground"
                          }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="border-t border-border pt-5 space-y-2 text-xs">
              <p className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4 text-primary shrink-0" />
                <span>{order.delivery_address}</span>
              </p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <span>{order.customer_phone}</span>
              </p>
            </div>
          </div>

          {/* Right Card: Live Map or Animated Status Card */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            {order.status === "out_for_delivery" ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-lg">
                    Live Delivery Map
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                    <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                    Rider En Route
                  </span>
                </div>
                <LiveDeliveryMap
                  orderId={order.id}
                  customerLat={order.delivery_lat}
                  customerLng={order.delivery_lng}
                  customerAddress={order.delivery_address}
                  variant="customer"
                  className="h-[420px]"
                />
              </div>
            ) : (
              <div className="min-h-[420px] flex flex-col items-center justify-center text-center p-8 space-y-4">
                <div className="text-7xl animate-bounce">
                  {order.status === "cancelled" ? "❌" : currentStep.emoji}
                </div>
                <h2 className="font-display font-bold text-2xl">
                  {order.status === "cancelled"
                    ? "Order Cancelled"
                    : currentStep.label}
                </h2>
                <p className="font-handwritten text-2xl text-muted-foreground max-w-sm">
                  {order.status === "cancelled"
                    ? "This order was cancelled."
                    : currentStep.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
