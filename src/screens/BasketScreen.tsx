import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { View, Text, Pressable, FlatList, Alert } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { RootStackParamList } from "../App";
import { fetchCart, fetchProducts, getOrCreateCartId, upsertCartItem, createOrder } from "../api";
import type { CartItem, Product } from "../types";
import Loading from "../ui/Loading";
import ErrorState from "../ui/ErrorState";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import { useCart } from "../state/CartContext";
import { formatMoney } from "../utils/money";

type Props = NativeStackScreenProps<RootStackParamList, "Basket">;

export default function BasketScreen({ navigation }: Props) {
  const { itemCount, refresh } = useCart();
  const [cartId, setCartId] = useState<string>("");
  const [items, setItems] = useState<CartItem[]>([]);
  const [productsById, setProductsById] = useState<Record<number, Product>>({});
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    try {
      setErr(null);
      setLoading(true);
      const id = await getOrCreateCartId();
      setCartId(id);
      const cart = await fetchCart(id);
      setItems(cart.items ?? []);

      const prods = await fetchProducts();
      const map: Record<number, Product> = {};
      for (const p of prods) map[p.id] = p;
      setProductsById(map);

      await refresh();
    } catch (e: any) {
      setErr(e?.message ?? "Failed to load basket");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => navigation.navigate("Basket")} style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Text style={{ fontSize: 16 }}>Items</Text>
          <Badge value={itemCount} />
        </Pressable>
      )
    });
  }, [navigation, itemCount]);

  const totalCents = useMemo(() => items.reduce((sum, x) => sum + x.quantity * x.unitPriceCents, 0), [items]);
  const currency = items[0]?.currency ?? "GBP";

  async function setQty(productId: number, quantity: number) {
    if (!cartId) return;
    await upsertCartItem(cartId, productId, Math.max(0, quantity));
    await load();
  }

  async function goCheckout() {
    try {
      const r = await createOrder(cartId);
      navigation.navigate("Checkout", { orderId: r.orderId });
    } catch (e: any) {
      Alert.alert("Checkout failed", String(e?.response?.data ?? e?.message ?? e));
    }
  }

  if (loading) return <Loading />;
  if (err) return <ErrorState message={err} onRetry={load} />;

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Card>
        <Text style={{ fontSize: 16, fontWeight: "600" }}>Total</Text>
        <Text style={{ marginTop: 6, fontSize: 18 }}>{formatMoney(totalCents, currency)}</Text>
      </Card>

      <FlatList
        data={items}
        keyExtractor={(x) => String(x.id)}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => {
          const name = productsById[item.productId]?.name ?? `Product #${item.productId}`;
          return (
            <Card>
              <Text style={{ fontSize: 16, fontWeight: "600" }}>{name}</Text>
              <Text style={{ opacity: 0.7, marginTop: 4 }}>
                {formatMoney(item.unitPriceCents, item.currency)} each
              </Text>

              <View style={{ flexDirection: "row", alignItems: "center", gap: 16, marginTop: 10 }}>
                <Pressable onPress={() => setQty(item.productId, item.quantity - 1)}>
                  <Text style={{ fontSize: 18 }}>−</Text>
                </Pressable>

                <Text style={{ fontSize: 16 }}>Qty: {item.quantity}</Text>

                <Pressable onPress={() => setQty(item.productId, item.quantity + 1)}>
                  <Text style={{ fontSize: 18 }}>+</Text>
                </Pressable>

                <Pressable onPress={() => setQty(item.productId, 0)} style={{ marginLeft: "auto" }}>
                  <Text style={{ fontSize: 15, opacity: 0.7 }}>Remove</Text>
                </Pressable>
              </View>
            </Card>
          );
        }}
      />

      <Pressable
        onPress={goCheckout}
        disabled={!items.length}
        style={{
          paddingVertical: 14,
          borderRadius: 16,
          alignItems: "center",
          backgroundColor: items.length ? "black" : "rgba(0,0,0,0.2)"
        }}
      >
        <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>Checkout</Text>
      </Pressable>
    </View>
  );
}
