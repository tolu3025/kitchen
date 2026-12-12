import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import { FoodCard } from "@/components/FoodCard";
import { DishDetailModal } from "@/components/DishDetailModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useData } from "@/contexts/DataContext";
import { useCart } from "@/contexts/CartContext";
import { formatNaira } from "@/lib/utils";
import type { MenuItem } from "@/types";

export default function FoodDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { menuItems, categories } = useData();
  const { addItem } = useCart();

  const item = menuItems.find((m) => m.id === id);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [modalItem, setModalItem] = useState<MenuItem | null>(null);

  if (!item) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="container py-20 text-center space-y-4">
          <h1 className="font-display font-bold text-2xl">Dish Not Found</h1>
          <p className="font-handwritten text-xl text-muted-foreground">
            We couldn&apos;t find this dish on our menu.
          </p>
          <Button asChild className="shadow-glow">
            <Link to="/menu">Back to Menu</Link>
          </Button>
        </main>
      </div>
    );
  }

  const category = categories.find((c) => c.id === item.category_id);
  const relatedItems = menuItems
    .filter(
      (m) =>
        m.id !== item.id &&
        m.is_available &&
        m.category_id === item.category_id
    )
    .slice(0, 4);

  const handleAdd = () => {
    addItem(item, quantity, notes.trim() || undefined);
    toast.success(`Added to cart! 🛒`, {
      description: `${quantity}× ${item.name} has been added to your cart.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="container py-8 md:py-12 max-w-6xl flex-1 space-y-14">
        <div>
          <Button variant="ghost" size="sm" asChild className="-ml-3 mb-6">
            <Link to="/menu">
              <ArrowLeft className="w-4 h-4" />
              Back to Menu
            </Link>
          </Button>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            {/* Dish Image */}
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-border bg-muted shadow-soft">
              <img
                src={item.image_url}
                alt={item.name}
                className="w-full h-full object-cover"
              />
              {item.is_featured && (
                <Badge className="absolute left-4 top-4 gap-1 bg-gold text-gold-foreground shadow-md">
                  <Sparkles className="w-3.5 h-3.5" />
                  Featured
                </Badge>
              )}
            </div>

            {/* Dish Info & Add to Cart */}
            <div className="rounded-3xl border border-border bg-card p-6 md:p-8 shadow-soft space-y-6">
              <div className="space-y-3">
                {category && (
                  <Badge variant="secondary" className="text-xs">
                    {category.name}
                  </Badge>
                )}
                <div className="flex items-start justify-between gap-4">
                  <h1 className="font-display font-bold text-2xl md:text-4xl">
                    {item.name}
                  </h1>
                  <span className="font-display font-bold text-2xl text-primary whitespace-nowrap">
                    {formatNaira(item.price)}
                  </span>
                </div>
                <p className="font-handwritten text-xl md:text-2xl text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  {item.prep_time_minutes} min prep time
                </span>
                {item.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>

              <div className="space-y-2">
                <Label htmlFor="food-notes">
                  Special Instructions (optional)
                </Label>
                <Textarea
                  id="food-notes"
                  rows={2}
                  placeholder="Any allergies or preferences? Let us know..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="resize-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t border-border">
                <div className="flex items-center justify-between sm:justify-center rounded-xl bg-secondary p-1">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 hover:text-primary disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-display font-bold text-base">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2.5 hover:text-primary"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <Button
                  size="lg"
                  className="flex-1 shadow-glow"
                  onClick={handleAdd}
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add to Cart - {formatNaira(item.price * quantity)}
                </Button>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  handleAdd();
                  navigate("/cart");
                }}
              >
                Add &amp; Go to Cart
              </Button>
            </div>
          </div>
        </div>

        {/* Related Dishes */}
        {relatedItems.length > 0 && (
          <section className="space-y-6">
            <div>
              <p className="font-handwritten text-xl text-primary">
                You might also enjoy
              </p>
              <h2 className="font-display font-bold text-2xl">
                More in {category?.name ?? "Our Menu"}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedItems.map((rel) => (
                <FoodCard
                  key={rel.id}
                  item={rel}
                  onSelect={setModalItem}
                  onQuickAdd={(dish) => {
                    addItem(dish, 1);
                    toast.success("Added to cart! 🛒", {
                      description: `${dish.name} has been added to your cart.`,
                    });
                  }}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <DishDetailModal
        item={modalItem}
        onClose={() => setModalItem(null)}
        onAddToCart={(dish, qty, special) => {
          addItem(dish, qty, special || undefined);
          toast.success("Added to cart! 🛒", {
            description: `${qty}× ${dish.name} has been added to your cart.`,
          });
        }}
      />
    </div>
  );
}
