import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CreditCard,
  Loader2,
  MapPin,
  Navigation,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useData } from "@/contexts/DataContext";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { formatNaira } from "@/lib/utils";

export default function Checkout() {
  const { items, totalPlates, totalPortions, subtotal, deliveryFee, total } =
    useCart();
  const { user, isDemoMode } = useAuth();
  const { createOrder } = useData();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [locating, setLocating] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      navigate("/plate", { replace: true });
    }
  }, [items.length, navigate]);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({ lat, lng });
        if (!address.trim()) {
          setAddress(`GPS Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
        }
        toast.success("Location captured!");
        setLocating(false);
      },
      () => {
        toast.error("Unable to get your current location. Enter address manually.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      toast.error("Please fill in your name, phone, and delivery address.");
      return;
    }

    setPaying(true);
    try {
      const order = await createOrder({
        customerId: user?.id ?? "guest-demo",
        customerName: fullName.trim(),
        customerPhone: phone.trim(),
        deliveryAddress: address.trim(),
        deliveryLat: coords?.lat ?? 7.9395,
        deliveryLng: coords?.lng ?? 4.4052,
        deliveryNotes: notes.trim() || undefined,
        items,
      });

      const redirectUrl = `${window.location.origin}/order-confirmation?order_id=${order.id}`;

      if (!isDemoMode && isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.functions.invoke(
          "flutterwave-payment",
          {
            body: {
              action: "initialize",
              orderId: order.id,
              amount: total,
              email: user?.email ?? "customer@batifekitchen.com",
              name: fullName.trim(),
              phone: phone.trim(),
              redirectUrl,
            },
          }
        );

        if (error || !data?.paymentLink) {
          throw new Error(error?.message || "Payment initialization failed");
        }
        window.location.href = data.paymentLink as string;
        return;
      }

      // Demo Mode: simulate Flutterwave redirect & confirmation
      const txRef = `FLW-DEMO-${order.id.slice(0, 8).toUpperCase()}`;
      toast.success("Demo Flutterwave payment authorized!");
      navigate(
        `/order-confirmation?order_id=${order.id}&tx_ref=${txRef}&transaction_id=DEMO-${Date.now()}&status=successful`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setPaying(false);
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="container py-10 flex-1 max-w-5xl">
        <div className="mb-8">
          <h1 className="font-display font-bold text-2xl md:text-3xl">
            Checkout
          </h1>
          <p className="font-handwritten text-xl text-muted-foreground mt-1">
            Almost there! Tell us where to deliver your hot meal
          </p>
        </div>

        <form
          onSubmit={handlePlaceOrder}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start"
        >
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Details */}
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display font-bold text-lg flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  Delivery Details
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleGetLocation}
                  disabled={locating}
                >
                  {locating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Getting location...
                    </>
                  ) : (
                    <>
                      <Navigation className="w-3.5 h-3.5 text-primary" />
                      Use GPS
                    </>
                  )}
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-name">Full Name</Label>
                  <Input
                    id="checkout-name"
                    placeholder="Amina Okafor"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-phone">Phone Number</Label>
                  <Input
                    id="checkout-phone"
                    placeholder="+234 803 000 0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkout-address">Delivery Address</Label>
                <Input
                  id="checkout-address"
                  placeholder="Street, house number, nearest landmark..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
                {coords && (
                  <p className="text-[11px] text-accent font-mono">
                    📍 GPS pinned: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkout-notes">Delivery Notes (optional)</Label>
                <Textarea
                  id="checkout-notes"
                  placeholder="Gate code, call on arrival, floor number..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft space-y-4">
              <h2 className="font-display font-bold text-lg flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                Payment Method
              </h2>

              <div className="rounded-2xl border-2 border-primary bg-primary/5 p-4 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-display font-bold text-sm">
                    Pay with Flutterwave
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Card, Bank Transfer, USSD, Mobile Money
                  </p>
                </div>
                <span className="rounded-full bg-primary text-primary-foreground text-[11px] font-bold px-3 py-1">
                  Flutterwave
                </span>
              </div>

              {isDemoMode && (
                <p className="text-[11px] text-muted-foreground">
                  Running in Demo Mode: clicking Pay will simulate a successful
                  Flutterwave transaction so you can test order tracking, admin,
                  and driver flows immediately.
                </p>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft space-y-5 sticky top-24">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display font-bold text-lg">Tray Summary</h2>
              <span className="text-[11px] font-semibold text-primary">
                {totalPlates} {totalPlates === 1 ? "plate" : "plates"} ·{" "}
                {totalPortions} port.
              </span>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((plate, idx) => (
                <div
                  key={plate.id}
                  className="text-xs border-b border-border/50 pb-2.5 last:border-b-0 space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-foreground">
                      {plate.isDrink ? `Drink #${idx + 1}` : `Plate #${idx + 1}`}:{" "}
                      {plate.plateCount}× {plate.menuItem.name} (
                      {plate.portions}{" "}
                      {plate.portionLabel ??
                        (plate.portions === 1 ? "portion" : "portions")}
                      )
                    </span>
                    <span className="font-bold whitespace-nowrap">
                      {formatNaira(plate.unitPlatePrice * plate.plateCount)}
                    </span>
                  </div>
                  {plate.sides.length > 0 && (
                    <p className="text-[11px] text-muted-foreground">
                      {plate.isDrink ? "Served: " : "Sides: "}
                      {plate.sides
                        .map((s) =>
                          s.quantity > 1 ? `${s.quantity}× ${s.name}` : s.name
                        )
                        .join(", ")}
                    </p>
                  )}
                  {plate.proteins.length > 0 && (
                    <p className="text-[11px] text-muted-foreground">
                      Proteins:{" "}
                      {plate.proteins
                        .map((p) =>
                          p.quantity > 1 ? `${p.quantity}× ${p.name}` : p.name
                        )
                        .join(", ")}
                    </p>
                  )}
                  {plate.specialInstructions && (
                    <p className="text-[11px] text-primary italic">
                      Note: {plate.specialInstructions}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-4 space-y-2.5 text-sm">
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

            <Button
              type="submit"
              className="w-full h-12 shadow-glow"
              disabled={paying}
            >
              {paying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                `Pay ${formatNaira(total)}`
              )}
            </Button>

            <p className="text-[11px] text-center text-muted-foreground inline-flex items-center justify-center gap-1.5 w-full">
              <ShieldCheck className="w-3.5 h-3.5 text-accent" />
              256-bit encrypted checkout
            </p>
          </div>
        </form>
      </main>
    </div>
  );
}
