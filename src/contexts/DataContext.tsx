import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import {
  SEED_CATEGORIES,
  SEED_MENU_ITEMS,
  SEED_ORDERS,
  SEED_USERS,
} from "@/data/seedData";
import type {
  AppRole,
  CartItem,
  MenuCategory,
  MenuItem,
  Order,
  OrderStatus,
  UserWithRoles,
} from "@/types";
import { DELIVERY_FEE, formatPlateInstructions } from "@/types";

interface CreateOrderPayload {
  customerId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryLat: number | null;
  deliveryLng: number | null;
  deliveryNotes?: string;
  items: CartItem[];
}

interface DataContextValue {
  categories: MenuCategory[];
  menuItems: MenuItem[];
  orders: Order[];
  users: UserWithRoles[];
  loading: boolean;
  refreshOrders: () => Promise<void>;
  refreshMenu: () => Promise<void>;
  refreshUsers: () => Promise<void>;
  createOrder: (payload: CreateOrderPayload) => Promise<Order>;
  markOrderPaid: (orderId: string, reference?: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  assignDriver: (orderId: string, driverId: string | null) => Promise<void>;
  claimOrder: (orderId: string, driverId: string) => Promise<void>;
  saveMenuItem: (
    item: Omit<MenuItem, "id"> & { id?: string }
  ) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;
  uploadMenuImage: (file: File) => Promise<string>;
  toggleUserRole: (userId: string, role: AppRole) => Promise<void>;
}

const KEYS = {
  menu: "batife_demo_menu",
  orders: "batife_demo_orders",
  users: "batife_demo_users",
};

const DataContext = createContext<DataContextValue | undefined>(undefined);

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const isDemo = !isSupabaseConfigured;
  const [categories, setCategories] = useState<MenuCategory[]>(SEED_CATEGORIES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() =>
    isDemo ? readLocal(KEYS.menu, SEED_MENU_ITEMS) : []
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    isDemo ? readLocal(KEYS.orders, SEED_ORDERS) : []
  );
  const [users, setUsers] = useState<UserWithRoles[]>(() =>
    isDemo ? readLocal(KEYS.users, SEED_USERS) : []
  );
  const [loading, setLoading] = useState(!isDemo);

  const persistDemo = useCallback(
    (nextMenu?: MenuItem[], nextOrders?: Order[], nextUsers?: UserWithRoles[]) => {
      if (!isDemo) return;
      if (nextMenu) localStorage.setItem(KEYS.menu, JSON.stringify(nextMenu));
      if (nextOrders)
        localStorage.setItem(KEYS.orders, JSON.stringify(nextOrders));
      if (nextUsers) localStorage.setItem(KEYS.users, JSON.stringify(nextUsers));
    },
    [isDemo]
  );

  const refreshMenu = useCallback(async () => {
    if (isDemo || !supabase) return;
    const [{ data: cats }, { data: items }] = await Promise.all([
      supabase
        .from("menu_categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order"),
      supabase.from("menu_items").select("*").order("created_at"),
    ]);
    if (cats) setCategories(cats as MenuCategory[]);
    if (items) setMenuItems(items as MenuItem[]);
  }, [isDemo]);

  const refreshOrders = useCallback(async () => {
    if (isDemo || !supabase) return;
    const { data } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });
    if (data) setOrders(data as Order[]);
  }, [isDemo]);

  const refreshUsers = useCallback(async () => {
    if (isDemo || !supabase) return;
    const [{ data: profiles }, { data: roleRows }] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("user_roles").select("user_id, role"),
    ]);
    if (profiles) {
      const merged: UserWithRoles[] = profiles.map((p) => ({
        ...p,
        roles: (roleRows ?? [])
          .filter((r: { user_id: string }) => r.user_id === p.user_id)
          .map((r: { role: AppRole }) => r.role),
      }));
      setUsers(merged);
    }
  }, [isDemo]);

  useEffect(() => {
    if (isDemo || !supabase) return;
    const client = supabase;
    Promise.all([refreshMenu(), refreshOrders(), refreshUsers()]).finally(() =>
      setLoading(false)
    );

    const channel = client
      .channel("orders-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        () => {
          void refreshOrders();
        }
      )
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  }, [isDemo, refreshMenu, refreshOrders, refreshUsers]);

  const createOrder = async (payload: CreateOrderPayload): Promise<Order> => {
    const subtotal = payload.items.reduce(
      (sum, i) => sum + i.unitPlatePrice * i.plateCount,
      0
    );
    const total = subtotal + DELIVERY_FEE;

    if (isDemo || !supabase) {
      const id = crypto.randomUUID();
      const order: Order = {
        id,
        customer_id: payload.customerId,
        customer_name: payload.customerName,
        driver_id: null,
        status: "pending",
        payment_status: "unpaid",
        subtotal,
        delivery_fee: DELIVERY_FEE,
        total,
        delivery_address: payload.deliveryAddress,
        delivery_lat: payload.deliveryLat,
        delivery_lng: payload.deliveryLng,
        customer_phone: payload.customerPhone,
        delivery_notes: payload.deliveryNotes,
        created_at: new Date().toISOString(),
        order_items: payload.items.map((item, i) => {
          const pLabel =
            item.portionLabel ?? (item.portions === 1 ? "portion" : "portions");
          return {
            id: `oi-${Date.now()}-${i}`,
            order_id: id,
            menu_item_id: item.menuItem.id,
            name: `${item.menuItem.name} (${item.portions} ${pLabel})`,
            quantity: item.plateCount,
            unit_price: item.unitPlatePrice,
            special_instructions: formatPlateInstructions(item),
          };
        }),
      };
      const next = [order, ...orders];
      setOrders(next);
      persistDemo(undefined, next);
      return order;
    }

    const { data: orderData, error } = await supabase
      .from("orders")
      .insert({
        customer_id: payload.customerId,
        status: "pending",
        payment_status: "unpaid",
        subtotal,
        delivery_fee: DELIVERY_FEE,
        total,
        delivery_address: payload.deliveryAddress,
        delivery_lat: payload.deliveryLat,
        delivery_lng: payload.deliveryLng,
        customer_phone: payload.customerPhone,
        delivery_notes: payload.deliveryNotes,
      })
      .select()
      .single();

    if (error || !orderData) throw new Error(error?.message ?? "Order failed");

    await supabase.from("order_items").insert(
      payload.items.map((i) => {
        const pLabel =
          i.portionLabel ?? (i.portions === 1 ? "portion" : "portions");
        return {
          order_id: orderData.id,
          menu_item_id: i.menuItem.id,
          name: `${i.menuItem.name} (${i.portions} ${pLabel})`,
          quantity: i.plateCount,
          unit_price: i.unitPlatePrice,
          special_instructions: formatPlateInstructions(i),
        };
      })
    );

    await refreshOrders();
    return orderData as Order;
  };

  const markOrderPaid = async (orderId: string, reference?: string) => {
    if (isDemo || !supabase) {
      const next = orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              payment_status: "paid" as const,
              status: o.status === "pending" ? ("confirmed" as const) : o.status,
              payment_reference: reference ?? o.payment_reference,
            }
          : o
      );
      setOrders(next);
      persistDemo(undefined, next);
      return;
    }
    await supabase
      .from("orders")
      .update({
        payment_status: "paid",
        status: "confirmed",
        payment_reference: reference,
      })
      .eq("id", orderId);
    await refreshOrders();
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (isDemo || !supabase) {
      const next = orders.map((o) =>
        o.id === orderId ? { ...o, status, updated_at: new Date().toISOString() } : o
      );
      setOrders(next);
      persistDemo(undefined, next);
      return;
    }
    await supabase.from("orders").update({ status }).eq("id", orderId);
    await refreshOrders();
  };

  const assignDriver = async (orderId: string, driverId: string | null) => {
    if (isDemo || !supabase) {
      const next = orders.map((o) =>
        o.id === orderId ? { ...o, driver_id: driverId } : o
      );
      setOrders(next);
      persistDemo(undefined, next);
      return;
    }
    await supabase
      .from("orders")
      .update({ driver_id: driverId })
      .eq("id", orderId);
    await refreshOrders();
  };

  const claimOrder = async (orderId: string, driverId: string) => {
    await assignDriver(orderId, driverId);
  };

  const saveMenuItem = async (
    item: Omit<MenuItem, "id"> & { id?: string }
  ) => {
    if (isDemo || !supabase) {
      let next: MenuItem[];
      if (item.id) {
        next = menuItems.map((m) =>
          m.id === item.id ? ({ ...m, ...item, id: item.id } as MenuItem) : m
        );
      } else {
        const created: MenuItem = {
          ...item,
          id: `m-${Date.now()}`,
        };
        next = [created, ...menuItems];
      }
      setMenuItems(next);
      persistDemo(next);
      return;
    }

    if (item.id) {
      const { id, ...rest } = item;
      await supabase.from("menu_items").update(rest).eq("id", id);
    } else {
      await supabase.from("menu_items").insert(item);
    }
    await refreshMenu();
  };

  const deleteMenuItem = async (id: string) => {
    if (isDemo || !supabase) {
      const next = menuItems.filter((m) => m.id !== id);
      setMenuItems(next);
      persistDemo(next);
      return;
    }
    await supabase.from("menu_items").delete().eq("id", id);
    await refreshMenu();
  };

  const uploadMenuImage = async (file: File): Promise<string> => {
    if (isDemo || !supabase) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });
    }
    const ext = file.name.split(".").pop() ?? "jpg";
    const filePath = `${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("menu-images")
      .upload(filePath, file);
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from("menu-images").getPublicUrl(filePath);
    return data.publicUrl;
  };

  const toggleUserRole = async (userId: string, role: AppRole) => {
    const target = users.find((u) => u.user_id === userId);
    if (!target) return;
    const has = target.roles.includes(role);

    if (isDemo || !supabase) {
      const next = users.map((u) => {
        if (u.user_id !== userId) return u;
        const nextRoles = has
          ? u.roles.filter((r) => r !== role)
          : [...u.roles, role];
        return {
          ...u,
          roles: nextRoles.length > 0 ? nextRoles : (["customer"] as AppRole[]),
        };
      });
      setUsers(next);
      persistDemo(undefined, undefined, next);
      return;
    }

    if (has) {
      await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", userId)
        .eq("role", role);
    } else {
      await supabase.from("user_roles").insert({ user_id: userId, role });
    }
    await refreshUsers();
  };

  return (
    <DataContext.Provider
      value={{
        categories,
        menuItems,
        orders,
        users,
        loading,
        refreshOrders,
        refreshMenu,
        refreshUsers,
        createOrder,
        markOrderPaid,
        updateOrderStatus,
        assignDriver,
        claimOrder,
        saveMenuItem,
        deleteMenuItem,
        uploadMenuImage,
        toggleUserRole,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}
