import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getOrCreateCartId, fetchCart } from "../api";

type CartState = { cartId: string | null; itemCount: number; refresh: () => Promise<void> };
const Ctx = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartId, setCartId] = useState<string | null>(null);
  const [itemCount, setItemCount] = useState<number>(0);

  async function refresh() {
    const id = await getOrCreateCartId();
    setCartId(id);
    const cart = await fetchCart(id);
    const count = (cart.items || []).reduce((sum, x) => sum + (x.quantity || 0), 0);
    setItemCount(count);
  }

  useEffect(() => { refresh().catch(() => {}); }, []);
  const value = useMemo(() => ({ cartId, itemCount, refresh }), [cartId, itemCount]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
