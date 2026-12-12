import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import { FoodCard } from "@/components/FoodCard";
import { DishDetailModal } from "@/components/DishDetailModal";
import { Input } from "@/components/ui/input";
import { useData } from "@/contexts/DataContext";
import { useCart } from "@/contexts/CartContext";
import { formatNaira } from "@/lib/utils";
import type { MenuItem } from "@/types";

export default function Menu() {
  const { categories, menuItems } = useData();
  const { addItem, totalItems, total } = useCart();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (!item.is_available) return false;
      if (selectedCategory !== "all" && item.category_id !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [menuItems, search, selectedCategory]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      {/* Sticky Filter Bar */}
      <div className="sticky top-16 md:top-20 z-40 glass border-b border-border/50 py-4">
        <div className="container space-y-4">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for dishes..."
              className="pl-10 bg-card"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                selectedCategory === "all"
                  ? "bg-primary text-primary-foreground shadow-glow"
                  : "bg-card border border-border text-foreground hover:bg-secondary"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  selectedCategory === cat.id
                    ? "bg-primary text-primary-foreground shadow-glow"
                    : "bg-card border border-border text-foreground hover:bg-secondary"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Grid */}
      <main className="container py-10 flex-1">
        <div className="mb-6 flex items-baseline justify-between">
          <h1 className="font-display font-bold text-2xl md:text-3xl">
            Our Menu
          </h1>
          <span className="text-xs text-muted-foreground">
            {filteredItems.length} dishes
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="text-center py-20 space-y-2">
            <p className="font-display font-bold text-lg">No dishes found</p>
            <p className="font-handwritten text-xl text-muted-foreground">
              Try searching for Jollof, Suya, Egusi, or Chapman
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map((item) => (
              <FoodCard
                key={item.id}
                item={item}
                onSelect={setSelectedItem}
                onQuickAdd={(dish) => {
                  addItem(dish, 1);
                  toast.success(`Added ${dish.name} to cart`);
                }}
              />
            ))}
          </div>
        )}
      </main>

      <DishDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onAddToCart={(item, qty, notes) => {
          addItem(item, qty, notes || undefined);
          toast.success("Added to cart! 🛒", {
            description: `${qty}× ${item.name} has been added to your cart.`,
          });
        }}
      />

      {/* Mobile Sticky View Cart Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 md:hidden">
          <Link
            to="/cart"
            className="flex items-center justify-between rounded-2xl bg-primary text-primary-foreground px-5 py-3.5 shadow-glow font-display font-bold text-sm"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              View Cart ({totalItems})
            </span>
            <span>{formatNaira(total)}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
