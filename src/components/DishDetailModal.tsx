import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, ExternalLink, Minus, Plus, Sparkles } from "lucide-react";
import type { MenuItem } from "@/types";
import { formatNaira } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface DishDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (item: MenuItem, quantity: number, notes: string) => void;
}

export function DishDetailModal({
  item,
  onClose,
  onAddToCart,
}: DishDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setQuantity(1);
    setNotes("");
  }, [item?.id]);

  if (!item) return null;

  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="p-0 overflow-hidden max-w-lg">
        <div className="relative aspect-[16/10] w-full bg-muted">
          <img
            src={item.image_url}
            alt={item.name}
            className="h-full w-full object-cover"
          />
          {item.is_featured && (
            <Badge className="absolute left-4 top-4 gap-1">
              <Sparkles className="w-3 h-3" />
              Featured
            </Badge>
          )}
        </div>

        <div className="p-6 space-y-5">
          <DialogHeader>
            <div className="flex items-start justify-between gap-3">
              <DialogTitle className="text-xl">{item.name}</DialogTitle>
              <span className="font-display font-bold text-lg text-primary whitespace-nowrap">
                {formatNaira(item.price)}
              </span>
            </div>
            <DialogDescription className="leading-relaxed pt-1">
              {item.description}
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground">
                <Clock className="w-3.5 h-3.5 text-primary" />
                {item.prep_time_minutes} min prep time
              </span>
              {item.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
            <Link
              to={`/menu/${item.id}`}
              onClick={onClose}
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0"
            >
              Full Page
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2">
            <Label htmlFor="special-instructions">
              Special Instructions (optional)
            </Label>
            <Textarea
              id="special-instructions"
              placeholder="e.g. Less pepper, extra plantain, no onions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <div className="flex items-center rounded-xl border border-border bg-background">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 hover:text-primary transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-display font-bold text-sm">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="p-3 hover:text-primary transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <Button
              className="flex-1 h-12 shadow-glow"
              onClick={() => {
                onAddToCart(item, quantity, notes.trim());
                onClose();
              }}
            >
              Add to Cart - {formatNaira(item.price * quantity)}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
