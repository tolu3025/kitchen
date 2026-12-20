import { Link } from "react-router-dom";
import { Clock, Plus, Sparkles, UtensilsCrossed } from "lucide-react";
import type { MenuItem } from "@/types";
import { getDishPlateConfig } from "@/data/plateOptions";
import { formatNaira } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";

interface FoodCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
  onQuickAdd?: (item: MenuItem) => void;
}

export function FoodCard({ item, onSelect }: FoodCardProps) {
  const { items } = useCart();
  const config = getDishPlateConfig(item);

  const matchingPlates = items.filter((i) => i.menuItem.id === item.id);
  const plateCount = matchingPlates.reduce((sum, i) => sum + i.plateCount, 0);
  const portionTotal = matchingPlates.reduce(
    (sum, i) => sum + i.portions * i.plateCount,
    0
  );

  const pairHint = config.isDrink
    ? "Chilled · Ice · Garnish options"
    : [
        config.sides
          .slice(0, 2)
          .map((s) => s.name.split(" (")[0])
          .join(", "),
        config.proteins.length > 0 ? `+ ${config.proteins.length} proteins` : "",
      ]
        .filter(Boolean)
        .join(" ");

  return (
    <div
      onClick={() => onSelect(item)}
      className="food-card group cursor-pointer overflow-hidden border border-border/70 bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={item.image_url}
          alt={item.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {item.is_featured && (
          <Badge className="absolute left-3 top-3 gap-1 bg-gold text-gold-foreground shadow-md">
            <Sparkles className="w-3 h-3" />
            Featured
          </Badge>
        )}
        {plateCount > 0 && (
          <Badge className="absolute left-3 bottom-3 gap-1 bg-accent text-accent-foreground shadow-md text-[11px]">
            {portionTotal}{" "}
            {portionTotal === 1 ? config.portionSingular : config.portionPlural}{" "}
            · {plateCount}{" "}
            {plateCount === 1
              ? config.plateUnitSingular
              : config.plateUnitPlural}
          </Badge>
        )}
        <Button
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(item);
          }}
          aria-label={
            config.isDrink
              ? `Order ${item.name}`
              : `Build plate with ${item.name}`
          }
          className="absolute right-3 bottom-3 rounded-full shadow-lg h-10 w-10"
        >
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      <div className="p-4 md:p-5 flex-1 flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/menu/${item.id}`}
            onClick={(e) => e.stopPropagation()}
            className="font-display font-bold text-base leading-snug hover:text-primary transition-colors line-clamp-1"
          >
            {item.name}
          </Link>
          <div className="text-right shrink-0">
            <span className="font-display font-bold text-primary text-base whitespace-nowrap block leading-none">
              {formatNaira(item.price)}
            </span>
            <span className="text-[10px] text-muted-foreground">
              per {config.portionSingular}
            </span>
          </div>
        </div>

        <p className="font-handwritten text-base text-muted-foreground line-clamp-2 min-h-[2.5rem] leading-snug flex-1">
          {item.description}
        </p>

        {/* Smart Pairing Hint */}
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-primary/90 bg-primary/5 border border-primary/15 rounded-lg px-2.5 py-1.5 min-w-0">
          <span className="shrink-0 leading-none">
            {config.isDrink ? "🧊" : "🍽️"}
          </span>
          <span className="truncate leading-tight">{pairHint}</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {item.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground shrink-0">
            <Clock className="w-3.5 h-3.5" />
            {item.prep_time_minutes} min
          </span>
        </div>

        <div
          className="flex items-center gap-2 pt-3 border-t border-border/50"
          onClick={(e) => e.stopPropagation()}
        >
          <Button variant="outline" size="sm" className="px-3" asChild>
            <Link to={`/menu/${item.id}`}>Details</Link>
          </Button>

          <Button
            size="sm"
            className="flex-1"
            onClick={() => onSelect(item)}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            {plateCount > 0
              ? `Another ${config.plateUnitSingular}`
              : config.isDrink
              ? "Order Drink"
              : "Build Plate"}
          </Button>
        </div>
      </div>
    </div>
  );
}
