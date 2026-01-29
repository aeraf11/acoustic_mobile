import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { View, Text, Pressable, FlatList, TextInput } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import type { RootStackParamList } from "../App";
import { fetchCategories } from "../api";
import type { Category } from "../types";
import Loading from "../ui/Loading";
import ErrorState from "../ui/ErrorState";
import Badge from "../ui/Badge";
import { useCart } from "../state/CartContext";

type Props = NativeStackScreenProps<RootStackParamList, "Categories">;

export default function CategoriesScreen({ navigation }: Props) {
  const { itemCount } = useCart();
  const [cats, setCats] = useState<Category[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    try {
      setErr(null);
      setLoading(true);
      const data = await fetchCategories();
      setCats(data);
    } catch (e: any) {
      setErr(e?.message ?? "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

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

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return cats;
    return cats.filter(c => c.name.toLowerCase().includes(s) || c.slug.toLowerCase().includes(s));
  }, [cats, q]);

  if (loading) return <Loading />;
  if (err) return <ErrorState message={err} onRetry={load} />;

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Search categories…"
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
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate("Products", { categorySlug: item.slug, categoryName: item.name })}
            style={{
              borderRadius: 16,
              borderWidth: 1,
              borderColor: "rgba(0,0,0,0.08)",
              padding: 14,
              backgroundColor: "white"
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "600" }}>{item.name}</Text>
            <Text style={{ opacity: 0.6, marginTop: 4 }}>{item.slug}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}
