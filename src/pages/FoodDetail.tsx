import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import { FoodCard } from "@/components/FoodCard";
import { DishDetailModal } from "@/components/DishDetailModal";
import { PlateBuilder } from "@/components/PlateBuilder";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useData } from "@/contexts/DataContext";
import { useCart, type PlateInput } from "@/contexts/CartContext";
import { getDishPlateConfig } from "@/data/plateOptions";
import { formatNaira } from "@/lib/utils";
import type { MenuItem } from "@/types";

export default function FoodDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { menuItems, categories } = useData();
  const { addPlate } = useCart();

  const item = menuItems.find((m) => m.id === id);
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
  const config = getDishPlateConfig(item);
  const relatedItems = menuItems
    .filter(
      (m) =>
        m.id !== item.id &&
        m.is_available &&
        m.category_id === item.category_id
    )
    .slice(0, 4);

  const handleSavePlate = (input: PlateInput) => {
    addPlate(input);
    const cfg = getDishPlateConfig(input.menuItem);
    const plateWord =
      input.plateCount === 1 ? cfg.plateUnitSingular : cfg.plateUnitPlural;
    toast.success("Plate added to your tray! 🍽️", {
      description: `${input.plateCount} ${plateWord} of ${input.menuItem.name} (${input.portions} ${input.portions === 1 ? cfg.portionSingular : cfg.portionPlural}) ready.`,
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Dish Visual Card (sticky on desktop) */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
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

              <div className="rounded-3xl border border-border bg-card p-6 shadow-soft space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {category && (
                    <Badge variant="secondary" className="text-xs">
                      {category.name}
                    </Badge>
                  )}
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                    {item.prep_time_minutes} min prep
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <h1 className="font-display font-bold text-2xl md:text-3xl">
                    {item.name}
                  </h1>
                  <div className="text-right shrink-0">
                    <span className="font-display font-bold text-2xl text-primary whitespace-nowrap block leading-none">
                      {formatNaira(item.price)}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      per {config.portionSingular}
                    </span>
                  </div>
                </div>

                <p className="font-handwritten text-xl text-muted-foreground leading-relaxed">
                  {item.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Plate Wizard */}
            <div className="lg:col-span-7 rounded-3xl border border-border bg-card p-5 md:p-6 shadow-soft space-y-3">
              <div className="border-b border-border/60 pb-3 flex items-baseline justify-between gap-2">
                <h2 className="font-display font-bold text-lg md:text-xl">
                  {config.isDrink ? "Customize Your Drink" : "Build Your Plate"}
                </h2>
                <p className="font-handwritten text-lg text-primary">
                  Step-by-step order
                </p>
              </div>

              <PlateBuilder
                item={item}
                layout="page"
                onSubmit={handleSavePlate}
                secondaryAction={{
                  label: "Serve & View Your Tray →",
                  onClick: (input) => {
                    handleSavePlate(input);
                    navigate("/plate");
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Related Dishes */}
        {relatedItems.length > 0 && (
          <section className="space-y-6">
            <div>
              <p className="font-handwritten text-xl text-primary">
                Complete your tray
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
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <DishDetailModal
        item={modalItem}
        onClose={() => setModalItem(null)}
        onSavePlate={(input) => handleSavePlate(input)}
      />
    </div>
  );
}
