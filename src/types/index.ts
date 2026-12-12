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

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  specialInstructions?: string;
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
