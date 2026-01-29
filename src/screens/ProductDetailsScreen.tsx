import React, { useEffect, useLayoutEffect, useState } from "react";
import { View, Text, Pressable, Image, ScrollView } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { RootStackParamList } from "../App";
import { api, getOrCreateCartId, upsertCartItem, ensureCartId } from "../api";
import type { Product } from "../types";
import Loading from "../ui/Loading";
import ErrorState from "../ui/ErrorState";
import Badge from "../ui/Badge";
import { useCart } from "../state/CartContext";
import { formatMoney } from "../utils/money";
import { resolveImageUrl } from "../utils/image";
import { toast } from "../ui/toast";
import { toAbsoluteUrl } from "../utils/url";

type Props = NativeStackScreenProps<RootStackParamList, "Product">;

export default function ProductDetailsScreen({ navigation, route }: Props) {
  const { itemCount, refresh } = useCart();
  const [p, setP] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    try {
      setErr(null);
      setLoading(true);
      const r = await api.get(`/api/products/${route.params.productId}`);
      setP(r.data);
    } catch (e: any) {
      setErr(e?.message ?? "Failed to load product");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [route.params.productId]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => navigation.navigate("Basket")} style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
          <Text style={{ fontSize: 16 }}>Basket</Text>
          <Badge value={itemCount} />
        </Pressable>
      )
    });
  }, [navigation, itemCount]);

  async function add() {
    try {
      if (!p) return;
      const cartId = await ensureCartId();
      await upsertCartItem(cartId, p.id, 1);
      await refresh();
      toast("Added to basket");
      navigation.navigate("Basket");
      
    } catch (e:any) {
      toast(String(e?.response?.data ?? e?.message ?? e), "Add to basket failed");
    }
  }

  if (loading) return <Loading />;
  if (err) return <ErrorState message={err} onRetry={load} />;
  if (!p) return <ErrorState message={"Not found"} />;

  const imgs = (p.images ?? []).map(i => resolveImageUrl(i.url)).filter(Boolean) as string[];
  const hero = imgs[0];

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <View style={{ height: 220, borderRadius: 18, overflow: "hidden", backgroundColor: "rgba(0,0,0,0.04)" }}>
        {hero ? <Image source={{ uri: hero }} style={{ width: "100%", height: "100%" }} /> : null}
      </View>

      <Text style={{ fontSize: 22, fontWeight: "700" }}>{p.name}</Text>
      <Text style={{ fontSize: 18, opacity: 0.8 }}>{formatMoney(p.priceCents, p.currency)}</Text>

      {p.description ? <Text style={{ marginTop: 4, lineHeight: 20, opacity: 0.75 }}>{p.description}</Text> : null}

      <Pressable onPress={add} style={{ paddingVertical: 12 }}>
        <Text style={{ fontSize: 16 }}>Add to basket</Text>
      </Pressable>

      {imgs.length > 1 ? (
        <View style={{ gap: 10 }}>
          <Text style={{ fontSize: 16, fontWeight: "600" }}>More images</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {imgs.slice(1).map((u) => (
              <View key={u} style={{ width: 110, height: 110, borderRadius: 16, overflow: "hidden", backgroundColor: "rgba(0,0,0,0.04)" }}>
                <Image source={{ uri: toAbsoluteUrl(u) }} style={{ width: "100%", height: "100%" }} />
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </ScrollView>
  );
}
