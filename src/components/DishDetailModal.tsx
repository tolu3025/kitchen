import { Link } from "react-router-dom";
import { Clock, ExternalLink, Sparkles } from "lucide-react";
import type { CartItem, MenuItem } from "@/types";
import type { PlateInput } from "@/contexts/CartContext";
import { formatNaira } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { PlateBuilder } from "@/components/PlateBuilder";

interface DishDetailModalProps {
  item: MenuItem | null;
  editingPlate?: CartItem | null;
  onClose: () => void;
  onSavePlate: (input: PlateInput, editingPlateId?: string) => void;
}

export function DishDetailModal({
  item,
  editingPlate,
  onClose,
  onSavePlate,
}: DishDetailModalProps) {
  if (!item) return null;

  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="p-0 overflow-hidden max-w-2xl">
        <div className="relative h-32 sm:h-36 w-full bg-muted">
          <img
            src={item.image_url}
            alt={item.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
          {item.is_featured && (
            <Badge className="absolute left-4 top-4 gap-1 bg-gold text-gold-foreground">
              <Sparkles className="w-3 h-3" />
              Featured
            </Badge>
          )}
          <div className="absolute bottom-4 left-5 right-5 text-white flex items-end justify-between gap-3">
            <div>
              <DialogHeader>
                <DialogTitle className="text-xl sm:text-2xl text-white">
                  {editingPlate ? `Edit Plate: ${item.name}` : item.name}
                </DialogTitle>
                <DialogDescription className="text-white/85 font-handwritten text-lg leading-snug line-clamp-2">
                  {item.description}
                </DialogDescription>
              </DialogHeader>
            </div>
            <span className="font-display font-bold text-lg sm:text-xl whitespace-nowrap bg-primary px-3 py-1 rounded-xl shadow">
              {formatNaira(item.price)}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                <Clock className="w-3 h-3 text-primary" />
                {item.prep_time_minutes} min prep
              </span>
              {item.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-[11px]">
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

          <PlateBuilder
            item={item}
            initialPlate={editingPlate}
            layout="modal"
            onSubmit={(input) => {
              onSavePlate(input, editingPlate?.id);
              onClose();
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
