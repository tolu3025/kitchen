import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { formatNaira } from "@/lib/utils";

export default function Cart() {
  const {
    items,
    totalItems,
    subtotal,
    deliveryFee,
    total,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="container py-10 flex-1 max-w-5xl">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display font-bold text-2xl md:text-3xl">
              Your Cart
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </p>
          </div>
          {items.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearCart}>
              <Trash2 className="w-4 h-4 text-destructive" />
              Clear Cart
            </Button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="font-display font-bold text-xl">
              Your cart is empty
            </h2>
            <p className="font-handwritten text-xl text-muted-foreground">
              Add some delicious Nigerian dishes to get started!
            </p>
            <Button asChild className="shadow-glow">
              <Link to="/menu">Browse Menu</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map(({ menuItem, quantity, specialInstructions }) => (
                <div
                  key={menuItem.id}
                  className="rounded-2xl border border-border bg-card p-4 flex gap-4 shadow-soft"
                >
                  <img
                    src={menuItem.image_url}
                    alt={menuItem.name}
                    className="w-20 h-20 md:w-24 md:h-24 rounded-xl object-cover shrink-0 bg-muted"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display font-bold text-sm md:text-base">
                          {menuItem.name}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {menuItem.description}
                        </p>
                        {specialInstructions && (
                          <p className="text-[11px] text-primary mt-1">
                            Note: {specialInstructions}
                          </p>
                        )}
                      </div>
                      <span className="font-display font-bold text-sm text-primary whitespace-nowrap">
                        {formatNaira(menuItem.price * quantity)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center rounded-xl border border-border bg-background">
                        <button
                          onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                          className="p-2 hover:text-primary"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold">
                          {quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                          className="p-2 hover:text-primary"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(menuItem.id)}
                        className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                        aria-label={`Remove ${menuItem.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft space-y-5 sticky top-24">
              <h2 className="font-display font-bold text-lg">Order Summary</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatNaira(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery Fee</span>
                  <span>{formatNaira(deliveryFee)}</span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between font-display font-bold text-base">
                  <span>Total</span>
                  <span className="text-primary">{formatNaira(total)}</span>
                </div>
              </div>

              {user ? (
                <Button
                  className="w-full h-12 shadow-glow"
                  onClick={() => navigate("/checkout")}
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  className="w-full h-12 shadow-glow"
                  onClick={() => navigate("/auth")}
                >
                  Sign in to Checkout
                  <ArrowRight className="w-4 h-4" />
                </Button>
              )}

              <p className="text-[11px] text-center text-muted-foreground inline-flex items-center justify-center gap-1.5 w-full">
                <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                Secure payment via Flutterwave
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
