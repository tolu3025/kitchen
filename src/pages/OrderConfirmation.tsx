import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, XCircle, ChefHat, Package, Truck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useData } from "@/contexts/DataContext";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";

export default function OrderConfirmation() {
  const [params] = useSearchParams();
  const orderId = params.get("order_id") ?? "";
  const transactionId = params.get("transaction_id") ?? "";
  const txRef = params.get("tx_ref") ?? "";
  const statusParam = params.get("status") ?? "";

  const { clearCart } = useCart();
  const { markOrderPaid } = useData();
  const [state, setState] = useState<"loading" | "success" | "failed">(
    "loading"
  );

  useEffect(() => {
    let active = true;
    const verify = async () => {
      if (statusParam === "cancelled" || statusParam === "failed") {
        if (active) setState("failed");
        return;
      }

      if (isSupabaseConfigured && supabase && transactionId && !transactionId.startsWith("DEMO-")) {
        try {
          const { data, error } = await supabase.functions.invoke(
            "flutterwave-payment",
            {
              body: { action: "verify", transactionId, orderId, txRef },
            }
          );
          if (!active) return;
          if (!error && data?.verified) {
            clearCart();
            setState("success");
          } else {
            setState("failed");
          }
          return;
        } catch {
          if (active) setState("failed");
          return;
        }
      }

      // Demo Mode verification
      if (orderId) {
        await markOrderPaid(orderId, txRef || undefined);
      }
      clearCart();
      setTimeout(() => {
        if (active) setState("success");
      }, 600);
    };

    void verify();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, transactionId, statusParam]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="container py-16 flex-1 flex items-center justify-center">
        <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 md:p-10 shadow-soft text-center space-y-6">
          {state === "loading" && (
            <>
              <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
              <h1 className="font-display font-bold text-2xl">
                Verifying Payment...
              </h1>
              <p className="text-sm text-muted-foreground">
                Please wait while we confirm your Flutterwave transaction.
              </p>
            </>
          )}

          {state === "success" && (
            <>
              <div className="w-16 h-16 rounded-full bg-accent/15 text-accent flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-2">
                <h1 className="font-display font-bold text-2xl md:text-3xl">
                  Order Confirmed! 🎉
                </h1>
                {orderId && (
                  <p className="text-xs font-mono text-muted-foreground">
                    Order #{orderId.slice(0, 8).toUpperCase()}
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-secondary/60 p-5 text-left space-y-4">
                <p className="font-display font-bold text-sm">
                  What happens next?
                </p>
                <div className="space-y-3 text-xs">
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0">
                      <ChefHat className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-semibold">1. Kitchen Prep</p>
                      <p className="text-muted-foreground">
                        Our chefs are freshly preparing your authentic dishes.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-full bg-gold/20 text-gold-foreground flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-semibold">2. Ready for Delivery</p>
                      <p className="text-muted-foreground">
                        Sealed hot and assigned to one of our riders.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-full bg-accent/15 text-accent flex items-center justify-center shrink-0">
                      <Truck className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="font-semibold">3. On the Way</p>
                      <p className="text-muted-foreground">
                        Track your rider live straight to your doorstep!
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                {orderId && (
                  <Button className="flex-1 shadow-glow" asChild>
                    <Link to={`/track/${orderId}`}>Track Live Order</Link>
                  </Button>
                )}
                <Button variant="outline" className="flex-1" asChild>
                  <Link to="/orders">View My Orders</Link>
                </Button>
              </div>
            </>
          )}

          {state === "failed" && (
            <>
              <div className="w-16 h-16 rounded-full bg-destructive/15 text-destructive flex items-center justify-center mx-auto">
                <XCircle className="w-9 h-9" />
              </div>
              <h1 className="font-display font-bold text-2xl">
                Payment Not Completed
              </h1>
              <p className="text-sm text-muted-foreground">
                We couldn&apos;t verify your payment. You can retry payment from
                your orders page or return to your tray.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button className="flex-1" asChild>
                  <Link to="/orders">Go to My Orders</Link>
                </Button>
                <Button variant="outline" className="flex-1" asChild>
                  <Link to="/plate">Back to Tray</Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
