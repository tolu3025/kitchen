import React, { createContext, useContext, useEffect, useState } from "react";
import {
  calculatePlateUnitPrice,
  DELIVERY_FEE,
  type CartItem,
  type MenuItem,
  type SelectedPlateOption,
} from "@/types";
import { getDishPlateConfig } from "@/data/plateOptions";

export interface PlateInput {
  menuItem: MenuItem;
  portions: number;
  sides: SelectedPlateOption[];
  proteins: SelectedPlateOption[];
  plateCount: number;
  specialInstructions?: string;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number; // Alias for totalPlates
  totalPlates: number;
  totalPortions: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  addPlate: (input: PlateInput) => CartItem;
  updatePlate: (plateId: string, input: PlateInput) => void;
  duplicatePlate: (plateId: string) => void;
  addItem: (
    menuItem: MenuItem,
    quantity?: number,
    specialInstructions?: string
  ) => void;
  updateQuantity: (plateIdOrMenuId: string, plateCount: number) => void;
  removeItem: (plateIdOrMenuId: string) => void;
  clearCart: () => void;
}

const CART_STORAGE_KEY = "batife_plates";
const CartContext = createContext<CartContextValue | undefined>(undefined);

function plateSignature(input: {
  menuItemId: string;
  portions: number;
  sides: SelectedPlateOption[];
  proteins: SelectedPlateOption[];
  specialInstructions?: string;
}): string {
  const s = [...input.sides]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((x) => `${x.id}:${x.quantity}`)
    .join(",");
  const p = [...input.proteins]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((x) => `${x.id}:${x.quantity}`)
    .join(",");
  return `${input.menuItemId}|${input.portions}|S:${s}|P:${p}|N:${(
    input.specialInstructions ?? ""
  ).trim()}`;
}

function hydrateLegacyItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry): CartItem | null => {
      if (!entry || typeof entry !== "object") return null;
      const item = entry as Partial<CartItem> & { menuItem?: MenuItem };
      if (!item.menuItem) return null;
      const cfg = getDishPlateConfig(item.menuItem);
      const portions = item.portions ?? 1;
      const sides = Array.isArray(item.sides) ? item.sides : [];
      const proteins = Array.isArray(item.proteins) ? item.proteins : [];
      const plateCount = item.plateCount ?? item.quantity ?? 1;
      const unitPlatePrice =
        item.unitPlatePrice ??
        calculatePlateUnitPrice(item.menuItem.price, portions, sides, proteins);
      return {
        id: item.id ?? `plate-${item.menuItem.id}-${Date.now()}`,
        menuItem: item.menuItem,
        portions,
        sides,
        proteins,
        plateCount,
        quantity: plateCount,
        unitPlatePrice,
        isDrink: item.isDrink ?? cfg.isDrink,
        portionLabel:
          item.portionLabel ??
          (portions === 1 ? cfg.portionSingular : cfg.portionPlural),
        specialInstructions: item.specialInstructions,
      };
    })
    .filter((x): x is CartItem => x !== null);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved =
        localStorage.getItem(CART_STORAGE_KEY) ??
        localStorage.getItem("batife_cart");
      return saved ? hydrateLegacyItems(JSON.parse(saved)) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addPlate = (input: PlateInput): CartItem => {
    const cfg = getDishPlateConfig(input.menuItem);
    const unitPlatePrice = calculatePlateUnitPrice(
      input.menuItem.price,
      input.portions,
      input.sides,
      input.proteins
    );
    const sig = plateSignature({
      menuItemId: input.menuItem.id,
      portions: input.portions,
      sides: input.sides,
      proteins: input.proteins,
      specialInstructions: input.specialInstructions,
    });

    const newEntry: CartItem = {
      id: `plate-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      menuItem: input.menuItem,
      portions: input.portions,
      sides: input.sides,
      proteins: input.proteins,
      plateCount: input.plateCount,
      quantity: input.plateCount,
      unitPlatePrice,
      isDrink: cfg.isDrink,
      portionLabel:
        input.portions === 1 ? cfg.portionSingular : cfg.portionPlural,
      specialInstructions: input.specialInstructions?.trim() || undefined,
    };

    setItems((prev) => {
      const matchIdx = prev.findIndex(
        (existing) =>
          plateSignature({
            menuItemId: existing.menuItem.id,
            portions: existing.portions,
            sides: existing.sides,
            proteins: existing.proteins,
            specialInstructions: existing.specialInstructions,
          }) === sig
      );
      if (matchIdx > -1) {
        const updated = [...prev];
        const nextCount = updated[matchIdx].plateCount + input.plateCount;
        updated[matchIdx] = {
          ...updated[matchIdx],
          plateCount: nextCount,
          quantity: nextCount,
        };
        return updated;
      }
      return [...prev, newEntry];
    });

    return newEntry;
  };

  const updatePlate = (plateId: string, input: PlateInput) => {
    const cfg = getDishPlateConfig(input.menuItem);
    const unitPlatePrice = calculatePlateUnitPrice(
      input.menuItem.price,
      input.portions,
      input.sides,
      input.proteins
    );
    setItems((prev) =>
      prev.map((item) =>
        item.id === plateId
          ? {
              ...item,
              portions: input.portions,
              sides: input.sides,
              proteins: input.proteins,
              plateCount: input.plateCount,
              quantity: input.plateCount,
              unitPlatePrice,
              isDrink: cfg.isDrink,
              portionLabel:
                input.portions === 1 ? cfg.portionSingular : cfg.portionPlural,
              specialInstructions: input.specialInstructions?.trim() || undefined,
            }
          : item
      )
    );
  };

  const duplicatePlate = (plateId: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== plateId) return item;
        const nextCount = item.plateCount + 1;
        return { ...item, plateCount: nextCount, quantity: nextCount };
      })
    );
  };

  const addItem = (
    menuItem: MenuItem,
    quantity = 1,
    specialInstructions?: string
  ) => {
    addPlate({
      menuItem,
      portions: 1,
      sides: [],
      proteins: [],
      plateCount: quantity,
      specialInstructions,
    });
  };

  const updateQuantity = (plateIdOrMenuId: string, plateCount: number) => {
    if (plateCount <= 0) {
      removeItem(plateIdOrMenuId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.id === plateIdOrMenuId || i.menuItem.id === plateIdOrMenuId
          ? { ...i, plateCount, quantity: plateCount }
          : i
      )
    );
  };

  const removeItem = (plateIdOrMenuId: string) => {
    setItems((prev) =>
      prev.filter(
        (i) => i.id !== plateIdOrMenuId && i.menuItem.id !== plateIdOrMenuId
      )
    );
  };

  const clearCart = () => setItems([]);

  const totalPlates = items.reduce((sum, i) => sum + i.plateCount, 0);
  const totalPortions = items.reduce(
    (sum, i) => sum + i.portions * i.plateCount,
    0
  );
  const subtotal = items.reduce(
    (sum, i) => sum + i.unitPlatePrice * i.plateCount,
    0
  );
  const deliveryFee = items.length > 0 ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems: totalPlates,
        totalPlates,
        totalPortions,
        subtotal,
        deliveryFee,
        total,
        addPlate,
        updatePlate,
        duplicatePlate,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
