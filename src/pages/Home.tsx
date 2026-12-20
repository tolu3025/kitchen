import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Clock,
  Flame,
  Leaf,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import { FoodCard } from "@/components/FoodCard";
import { DishDetailModal } from "@/components/DishDetailModal";
import { Button } from "@/components/ui/button";
import { useData } from "@/contexts/DataContext";
import { useCart, type PlateInput } from "@/contexts/CartContext";
import { getDishPlateConfig } from "@/data/plateOptions";
import type { MenuItem } from "@/types";

export default function Home() {
  const { menuItems } = useData();
  const { addPlate } = useCart();
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const featuredItems = menuItems
    .filter((i) => i.is_featured && i.is_available)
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

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-28 lg:py-32">
        <div className="absolute inset-0 gradient-warm opacity-10 pointer-events-none" />
        <div className="container relative z-10 text-center max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs md:text-sm font-semibold text-primary">
            <Flame className="w-4 h-4" />
            Fresh from our kitchen
          </div>

          <h1 className="font-display font-extrabold text-4xl md:text-6xl lg:text-7xl tracking-tight leading-[1.1]">
            Authentic Nigerian
            <span className="text-primary block mt-1">Cuisine</span>
          </h1>

          <p className="font-handwritten text-xl md:text-2xl lg:text-3xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Experience the rich flavors of West Africa, prepared with love and
            delivered fresh to your doorstep
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Button size="lg" className="shadow-glow" asChild>
              <Link to="/menu">
                Order Now
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/menu">View Full Menu</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 3-Column Highlights Strip */}
      <section className="py-12 border-y border-border/50 bg-card/50">
        <div className="container grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center gap-4 rounded-2xl p-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm md:text-base">
                Fast Delivery
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                30-45 mins average
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl p-4">
            <div className="w-12 h-12 rounded-xl bg-accent/10 text-accent flex items-center justify-center shrink-0">
              <Leaf className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm md:text-base">
                Fresh Ingredients
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Locally sourced daily
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl p-4">
            <div className="w-12 h-12 rounded-xl bg-gold/15 text-gold flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm md:text-base">
                Top Rated
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                4.9 ★ from 2,000+ reviews
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Chef's Favorites */}
      <section className="py-16 md:py-24">
        <div className="container space-y-10">
          <div className="text-center space-y-2">
            <p className="font-handwritten text-xl text-primary">
              Our Specialties
            </p>
            <h2 className="font-display font-bold text-3xl md:text-4xl">
              Chef&apos;s Favorites
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredItems.map((item) => (
              <FoodCard
                key={item.id}
                item={item}
                onSelect={setSelectedItem}
              />
            ))}
          </div>

          <div className="text-center pt-2">
            <Button variant="outline" size="lg" asChild>
              <Link to="/menu">
                View Full Menu
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Promotional CTA Banner */}
      <section className="py-14 md:py-20">
        <div className="container">
          <div className="relative overflow-hidden rounded-3xl gradient-warm p-8 md:p-14 text-center text-primary-foreground shadow-glow">
            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <h2 className="font-display font-bold text-2xl md:text-4xl">
                Ready to taste the best?
              </h2>
              <p className="font-handwritten text-xl md:text-2xl opacity-95">
                Order now and get your first delivery free with code{" "}
                <span className="font-display font-bold bg-white/20 px-2.5 py-0.5 rounded-lg text-base">
                  BATIFE10
                </span>
              </p>
              <div className="pt-2">
                <Button
                  size="lg"
                  variant="secondary"
                  className="bg-card text-foreground hover:bg-card/90"
                  asChild
                >
                  <Link to="/menu">
                    Start Your Order
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-12 bg-card border-t border-border">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div>
              <p className="font-display font-bold text-sm">Batife Kitchen</p>
              <p className="text-xs text-muted-foreground">Lagos, Nigeria</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            © 2024 Batife Kitchen. All rights reserved.
          </p>
        </div>
      </footer>

      <DishDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onSavePlate={(input) => handleSavePlate(input)}
      />
    </div>
  );
}
