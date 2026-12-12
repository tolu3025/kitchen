import { Clock, Plus, Sparkles } from "lucide-react";
import type { MenuItem } from "@/types";
import { formatNaira } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface FoodCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

export function FoodCard({ item, onSelect, onQuickAdd }: FoodCardProps) {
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
          <Badge className="absolute left-3 top-3 gap-1 shadow-md">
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
          aria-label={`Add ${item.name} to cart`}
          className="absolute right-3 bottom-3 rounded-full shadow-lg h-10 w-10"
        >
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      <div className="p-4 md:p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="font-display font-bold text-base leading-snug group-hover:text-primary transition-colors">
            {item.name}
          </h3>
          <span className="font-display font-bold text-primary text-sm whitespace-nowrap">
            {formatNaira(item.price)}
          </span>
        </div>

        <p className="text-xs text-muted-foreground line-clamp-2 mb-3 flex-1 leading-relaxed">
          {item.description}
        </p>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/50">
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
      </div>
    </div>
  );
}
