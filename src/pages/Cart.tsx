import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Copy,
  Minus,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import { DishDetailModal } from "@/components/DishDetailModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart, type PlateInput } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { formatNaira } from "@/lib/utils";
import type { CartItem } from "@/types";

export default function Cart() {
  const {
    items,
    totalPlates,
    totalPortions,
    subtotal,
    deliveryFee,
    total,
    updateQuantity,
    updatePlate,
    duplicatePlate,
    removeItem,
    clearCart,
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [editingPlate, setEditingPlate] = useState<CartItem | null>(null);

  const handleUpdatePlate = (input: PlateInput, editingPlateId?: string) => {
    if (!editingPlateId) return;
    updatePlate(editingPlateId, input);
    toast.success("Plate updated! 🍽️", {
      description: `Your ${input.menuItem.name} plate has been updated.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="container py-10 flex-1 max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="font-handwritten text-xl text-primary leading-none mb-1">
              Batife Kitchen Counter
            </p>
            <h1 className="font-display font-bold text-2xl md:text-3xl">
              Your Plates &amp; Tray
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              {totalPlates} {totalPlates === 1 ? "plate" : "plates"} ·{" "}
              {totalPortions} total{" "}
              {totalPortions === 1 ? "portion" : "portions"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/menu">
                    <Plus className="w-4 h-4" />
                    Add Another Plate
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" onClick={clearCart}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                  Clear Tray
                </Button>
              </>
            )}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto text-muted-foreground">
              <UtensilsCrossed className="w-8 h-8" />
            </div>
            <h2 className="font-display font-bold text-xl">
              Your tray is empty
            </h2>
            <p className="font-handwritten text-xl text-muted-foreground">
              Pick a dish, choose your portions, sides, and proteins like at our
              counter!
            </p>
            <Button asChild className="shadow-glow">
              <Link to="/menu">Build Your First Plate</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Plates Stack */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((plate, idx) => {
                const {
                  id,
                  menuItem,
                  portions,
                  sides,
                  proteins,
                  plateCount,
                  unitPlatePrice,
                  portionLabel,
                  isDrink,
                  specialInstructions,
                } = plate;
                const pLabel =
                  portionLabel ?? (portions === 1 ? "portion" : "portions");
                const unitWord = isDrink
                  ? plateCount === 1
                    ? "drink"
                    : "drinks"
                  : plateCount === 1
                  ? "plate"
                  : "plates";

                return (
                  <div
                    key={id}
                    className="rounded-3xl border border-border bg-card p-5 shadow-soft space-y-4"
                  >
                    <div className="flex gap-4">
                      <img
                        src={menuItem.image_url}
                        alt={menuItem.name}
                        className="w-20 h-20 md:w-24 md:h-24 rounded-2xl object-cover shrink-0 bg-muted"
                      />
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-0.5">
                              <Badge
                                variant="secondary"
                                className="text-[10px] font-bold"
                              >
                                {isDrink
                                  ? `Drink #${idx + 1}`
                                  : `Plate #${idx + 1}`}
                              </Badge>
                              <Badge className="text-[10px] bg-primary/15 text-primary border-primary/25">
                                {portions} {pLabel}
                              </Badge>
                            </div>
                            <h3 className="font-display font-bold text-sm md:text-base">
                              {menuItem.name}
                            </h3>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-display font-bold text-base text-primary block leading-none">
                              {formatNaira(unitPlatePrice * plateCount)}
                            </span>
                            {plateCount > 1 && (
                              <span className="text-[10px] text-muted-foreground">
                                {formatNaira(unitPlatePrice)} /{" "}
                                {isDrink ? "drink" : "plate"}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Sides & Proteins breakdown */}
                        <div className="space-y-1.5 text-xs">
                          {sides.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-semibold text-muted-foreground">
                                {isDrink ? "Served:" : "Sides:"}
                              </span>
                              {sides.map((s) => (
                                <span
                                  key={s.id}
                                  className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px]"
                                >
                                  {s.emoji}{" "}
                                  {s.quantity > 1 ? `${s.quantity}× ` : ""}
                                  {s.name}
                                </span>
                              ))}
                            </div>
                          )}

                          {proteins.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[11px] font-semibold text-muted-foreground">
                                Proteins:
                              </span>
                              {proteins.map((p) => (
                                <span
                                  key={p.id}
                                  className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[11px] font-medium"
                                >
                                  {p.emoji}{" "}
                                  {p.quantity > 1 ? `${p.quantity}× ` : ""}
                                  {p.name}
                                </span>
                              ))}
                            </div>
                          )}

                          {specialInstructions && (
                            <p className="text-[11px] text-primary italic pt-0.5">
                              Kitchen note: {specialInstructions}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/60">
                      <div className="flex items-center rounded-xl border border-border bg-background">
                        <button
                          onClick={() => updateQuantity(id, plateCount - 1)}
                          className="p-2 hover:text-primary"
                          aria-label="Decrease plate count"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-center text-xs font-display font-bold">
                          {plateCount} {unitWord}
                        </span>
                        <button
                          onClick={() => updateQuantity(id, plateCount + 1)}
                          className="p-2 hover:text-primary"
                          aria-label="Increase plate count"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingPlate(plate)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            duplicatePlate(id);
                            toast.success("Added another identical plate!");
                          }}
                          title="Duplicate this exact plate"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          +1 Same
                        </Button>
                        <button
                          onClick={() => removeItem(id)}
                          className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                          aria-label={`Remove ${menuItem.name} plate`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Plate Summary */}
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft space-y-5 sticky top-24">
              <h2 className="font-display font-bold text-lg">Tray Summary</h2>

              <div className="rounded-2xl bg-secondary/60 p-3.5 grid grid-cols-2 gap-3 text-center">
                <div>
                  <p className="font-display font-bold text-xl text-primary leading-none">
                    {totalPlates}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Total {totalPlates === 1 ? "Plate" : "Plates"}
                  </p>
                </div>
                <div className="border-l border-border">
                  <p className="font-display font-bold text-xl text-foreground leading-none">
                    {totalPortions}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Total {totalPortions === 1 ? "Portion" : "Portions"}
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Plates Subtotal</span>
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
                  Sign in to Order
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

      <DishDetailModal
        item={editingPlate?.menuItem ?? null}
        editingPlate={editingPlate}
        onClose={() => setEditingPlate(null)}
        onSavePlate={handleUpdatePlate}
      />
    </div>
  );
}
