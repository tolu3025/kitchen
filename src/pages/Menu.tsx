import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import { FoodCard } from "@/components/FoodCard";
import { DishDetailModal } from "@/components/DishDetailModal";
import { Input } from "@/components/ui/input";
import { useData } from "@/contexts/DataContext";
import { useCart, type PlateInput } from "@/contexts/CartContext";
import { getDishPlateConfig } from "@/data/plateOptions";
import { formatNaira } from "@/lib/utils";
import type { MenuItem } from "@/types";

export default function Menu() {
  const { categories, menuItems } = useData();
  const { addPlate, totalPlates, totalPortions, total } = useCart();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const handleSavePlate = (input: PlateInput) => {
    addPlate(input);
    const cfg = getDishPlateConfig(input.menuItem);
    const plateWord =
      input.plateCount === 1 ? cfg.plateUnitSingular : cfg.plateUnitPlural;
    toast.success("Plate added to your tray! 🍽️", {
      description: `${input.plateCount} ${plateWord} of ${input.menuItem.name} (${input.portions} ${input.portions === 1 ? cfg.portionSingular : cfg.portionPlural}) ready.`,
    });
  };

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
      <main className="container py-10 pb-28 md:pb-20 flex-1">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="font-display font-bold text-2xl md:text-3xl">
              Our Menu
            </h1>
            <p className="font-handwritten text-lg text-muted-foreground">
              Tap any dish to choose portions, side dishes &amp; proteins
            </p>
          </div>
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
              />
            ))}
          </div>
        )}
      </main>

      <DishDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onSavePlate={(input) => handleSavePlate(input)}
      />

      {/* Mobile Sticky View Tray Bar */}
      {totalPlates > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 md:hidden">
          <Link
            to="/plate"
            className="flex items-center justify-between rounded-2xl bg-primary text-primary-foreground px-5 py-3.5 shadow-glow font-display font-bold text-sm"
          >
            <span className="inline-flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4" />
              {totalPlates} {totalPlates === 1 ? "Plate" : "Plates"} ({totalPortions} port.)
            </span>
            <span>{formatNaira(total)}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
