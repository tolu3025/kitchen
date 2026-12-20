export type AppRole = "customer" | "driver" | "admin";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed";

export interface MenuCategory {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
}

export interface MenuItem {
  id: string;
  category_id: string | null;
  name: string;
  description: string;
  price: number;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
  prep_time_minutes: number;
  tags: string[];
  created_at?: string;
}

export interface PlateOption {
  id: string;
  name: string;
  price: number;
  emoji: string;
  description?: string;
  included?: boolean;
}

export interface SelectedPlateOption {
  id: string;
  name: string;
  price: number;
  emoji: string;
  quantity: number;
}

export interface DishPlateConfig {
  portionSingular: string; // e.g. "portion", "wrap", "pack", "bottle", "glass"
  portionPlural: string; // e.g. "portions", "wraps", "packs", "bottles", "glasses"
  portionPrompt: string; // e.g. "How many portions of rice?"
  portionHelper: string; // e.g. "1 portion fills a standard plate base"
  sidesTitle: string; // e.g. "Choose Side Dishes" or "Choose Your Swallow"
  sidesSubtitle: string;
  proteinsTitle: string; // e.g. "Add Proteins"
  proteinsSubtitle: string;
  plateUnitSingular: string; // e.g. "plate", "pack", "drink"
  plateUnitPlural: string; // e.g. "plates", "packs", "drinks"
  isDrink: boolean;
  maxPortions: number;
  sides: PlateOption[];
  proteins: PlateOption[];
}

export interface CartItem {
  id: string; // Unique plate entry id so multiple customized plates of the same dish stay separate
  menuItem: MenuItem;
  portions: number; // Main dish portions on one plate (e.g., 2 portions of Jollof Rice)
  sides: SelectedPlateOption[];
  proteins: SelectedPlateOption[];
  plateCount: number; // Total identical plates ordered
  quantity: number; // Mirrors plateCount for backwards compatibility
  unitPlatePrice: number; // Price of 1 plate including portions + sides + proteins
  isDrink?: boolean;
  portionLabel?: string; // e.g. "portions" / "wraps"
  specialInstructions?: string;
}

export function calculatePlateUnitPrice(
  basePrice: number,
  portions: number,
  sides: SelectedPlateOption[],
  proteins: SelectedPlateOption[]
): number {
  const baseTotal = basePrice * portions;
  const sidesTotal = sides.reduce((sum, s) => sum + s.price * s.quantity, 0);
  const proteinsTotal = proteins.reduce(
    (sum, p) => sum + p.price * p.quantity,
    0
  );
  return baseTotal + sidesTotal + proteinsTotal;
}

export function formatPlateInstructions(item: CartItem): string {
  const parts: string[] = [];
  const pLabel = item.portionLabel ?? (item.portions === 1 ? "portion" : "portions");
  parts.push(`Portions: ${item.portions} ${pLabel}`);
  if (item.sides.length > 0) {
    parts.push(
      `Sides: ${item.sides
        .map((s) => (s.quantity > 1 ? `${s.quantity}× ${s.name}` : s.name))
        .join(", ")}`
    );
  }
  if (item.proteins.length > 0) {
    parts.push(
      `Proteins: ${item.proteins
        .map((p) => (p.quantity > 1 ? `${p.quantity}× ${p.name}` : p.name))
        .join(", ")}`
    );
  }
  if (item.specialInstructions?.trim()) {
    parts.push(`Note: ${item.specialInstructions.trim()}`);
  }
  return parts.join(" | ");
}

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email?: string;
  phone?: string;
  default_lat?: number | null;
  default_lng?: number | null;
  created_at: string;
}

export interface UserWithRoles extends Profile {
  roles: AppRole[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  name: string;
  quantity: number;
  unit_price: number;
  special_instructions?: string | null;
}

export interface Order {
  id: string;
  customer_id: string;
  customer_name?: string;
  driver_id: string | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_reference?: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  delivery_address: string;
  delivery_lat: number | null;
  delivery_lng: number | null;
  customer_phone: string;
  delivery_notes?: string | null;
  created_at: string;
  updated_at?: string;
  order_items?: OrderItem[];
}

export const DELIVERY_FEE = 500;

export const KITCHEN_LOCATION = {
  name: "Batife Kitchen",
  address: "Iyalaje Complex, Wema Bank, Okuku, Osun State, Nigeria",
  lat: 7.9353,
  lng: 4.4001,
};

export const ORDER_STATUS_STEPS: {
  key: OrderStatus;
  label: string;
  description: string;
  emoji: string;
}[] = [
  {
    key: "pending",
    label: "Order Placed",
    description: "Waiting for kitchen confirmation",
    emoji: "📝",
  },
  {
    key: "confirmed",
    label: "Order Confirmed",
    description: "Kitchen has received your order",
    emoji: "✅",
  },
  {
    key: "preparing",
    label: "Preparing",
    description: "Our chefs are cooking your fresh meal",
    emoji: "👨‍🍳",
  },
  {
    key: "ready",
    label: "Ready for Pickup",
    description: "Packed hot and waiting for a driver",
    emoji: "📦",
  },
  {
    key: "out_for_delivery",
    label: "Out for Delivery",
    description: "Your rider is on the way to you",
    emoji: "🚚",
  },
  {
    key: "delivered",
    label: "Delivered",
    description: "Enjoy your authentic Nigerian meal!",
    emoji: "🍽️",
  },
];
