import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { View, Text, Pressable, FlatList, TextInput, Image } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { RootStackParamList } from "../App";
import { fetchProducts, getOrCreateCartId, upsertCartItem, ensureCartId } from "../api";
import type { Product } from "../types";
import Loading from "../ui/Loading";
import ErrorState from "../ui/ErrorState";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import { useCart } from "../state/CartContext";
import { formatMoney } from "../utils/money";
import { resolveImageUrl } from "../utils/image";
import { toast } from "../ui/toast";
import { toAbsoluteUrl } from "../utils/url";

type Props = NativeStackScreenProps<RootStackParamList, "Products">;

export default function ProductListScreen({ navigation, route }: Props) {
  const { itemCount, refresh } = useCart();
  const [items, setItems] = useState<Product[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const categorySlug = route.params?.categorySlug;
  const categoryName = route.params?.categoryName;

  async function load() {
    try {
      setErr(null);
      setLoading(true);
      const data = await fetchProducts({ categorySlug });
      setItems(data);
    } catch (e: any) {
      setErr(e?.message ?? "Failed to load products");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [categorySlug]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: categoryName ?? "Products",
      headerRight: () => (
        <Pressable onPress={() => navigation.navigate("Basket")} style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Text style={{ fontSize: 16 }}>Basket</Text>
          <Badge value={itemCount} />
        </Pressable>
      )
    });
  }, [navigation, itemCount, categoryName]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter(p => p.name.toLowerCase().includes(s) || (p.description ?? "").toLowerCase().includes(s));
  }, [items, q]);

  async function addToBasket(productId: number) {
    try {
      const cartId = await ensureCartId();
      await upsertCartItem(cartId, productId, 1);
      await refresh();
      toast("Added to basket");
      navigation.navigate("Basket");
    } catch (e: any) {
      toast(String(e?.response?.data ?? e?.message ?? e), "Add to basket failed");
    }
  }

  if (loading) return <Loading />;
  if (err) return <ErrorState message={err} onRetry={load} />;

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Search products…"
        style={{
          borderWidth: 1,
          borderColor: "rgba(0,0,0,0.10)",
          borderRadius: 14,
          paddingHorizontal: 12,
          paddingVertical: 10
        }}
      />

      <FlatList
        data={filtered}
        keyExtractor={(x) => String(x.id)}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => {
          const img = resolveImageUrl(item.images?.[0]?.url);
          return (
            <Pressable onPress={() => navigation.navigate("Product", { productId: item.id })}>
              <Card>
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <View style={{ width: 72, height: 72, borderRadius: 14, overflow: "hidden", backgroundColor: "rgba(0,0,0,0.04)" }}>
                    {img ? <Image source={{ uri: toAbsoluteUrl(img) }} style={{ width: 72, height: 72 }} /> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: "600" }}>{item.name}</Text>
                    <Text style={{ marginTop: 4, opacity: 0.7 }}>{formatMoney(item.priceCents, item.currency)}</Text>
                    <View style={{ marginTop: 10, flexDirection: "row", gap: 14 }}>
                      <Pressable onPress={() => addToBasket(item.id)}>
                        <Text style={{ fontSize: 15 }}>Add to basket</Text>
                      </Pressable>
                      <Pressable onPress={() => navigation.navigate("Product", { productId: item.id })}>
                        <Text style={{ fontSize: 15, opacity: 0.7 }}>View</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              </Card>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
