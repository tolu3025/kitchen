import { Link } from "react-router-dom";
import { Clock, Minus, Plus, ShoppingBag, Sparkles } from "lucide-react";
import type { MenuItem } from "@/types";
import { formatNaira } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";

interface FoodCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

export function FoodCard({ item, onSelect, onQuickAdd }: FoodCardProps) {
  const { items, updateQuantity } = useCart();
  const cartEntry = items.find((i) => i.menuItem.id === item.id);
  const inCartQty = cartEntry?.quantity ?? 0;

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
        <Button
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            onQuickAdd(item);
          }}
          aria-label={`Quick add ${item.name} to cart`}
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
          <span className="font-display font-bold text-primary text-base whitespace-nowrap">
            {formatNaira(item.price)}
          </span>
        </div>

        <p className="font-handwritten text-base text-muted-foreground line-clamp-2 min-h-[2.5rem] leading-snug flex-1">
          {item.description}
        </p>

        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {item.tags.slice(0, 3).map((tag) => (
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

          {inCartQty > 0 ? (
            <div className="flex-1 flex items-center justify-between rounded-lg border border-primary/40 bg-primary/10 px-1.5 h-9">
              <button
                type="button"
                onClick={() => updateQuantity(item.id, inCartQty - 1)}
                className="p-1.5 text-primary hover:bg-primary/15 rounded-md"
                aria-label={`Remove one ${item.name}`}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-display font-bold text-primary">
                {inCartQty} in cart
              </span>
              <button
                type="button"
                onClick={() => onQuickAdd(item)}
                className="p-1.5 text-primary hover:bg-primary/15 rounded-md"
                aria-label={`Add one more ${item.name}`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <Button
              size="sm"
              className="flex-1"
              onClick={() => onQuickAdd(item)}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add to Cart
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
