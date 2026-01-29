import React, { useEffect, useState } from "react";
import { View, Text, Pressable, Alert, TextInput } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useStripe } from "@stripe/stripe-react-native";

import type { RootStackParamList } from "../App";
import { createPaymentIntent } from "../api";
import { clearCartId, getOrCreateCartId, clearCartServer } from "../api";
import Loading from "../ui/Loading";
import { useCart } from "../state/CartContext";
import { toast } from "../ui/toast";

type Props = NativeStackScreenProps<RootStackParamList, "Checkout">;

export default function CheckoutScreen({ route, navigation }: Props) {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const { refresh } = useCart();

  useEffect(() => {
    (async () => {
      try {
        setBusy(true);
        const { clientSecret } = await createPaymentIntent(route.params.orderId);
        const init = await initPaymentSheet({
          paymentIntentClientSecret: clientSecret,
          merchantDisplayName: "Listing App"
        });
        if (init.error) {
          Alert.alert("Payment init failed", init.error.message);
          return;
        }
        setReady(true);
      } catch (e: any) {
        Alert.alert("Payment init failed", String(e?.response?.data ?? e?.message ?? e));
      } finally {
        setBusy(false);
      }
    })();
  }, [route.params.orderId]);

  async function pay() {
    if (!ready) return;
    const res = await presentPaymentSheet();
    if (res.error) {
      toast(res.error.message ?? "Payment failed", "Payment");
      return;
    }
    // Alert.alert("Payment complete", "If webhook is configured, the order will be marked Paid.");
      // ✅ Clear cart for next order
      const cartId = await getOrCreateCartId();
    await clearCartServer(cartId);
    await clearCartId();
    await refresh();

    toast("Payment complete. Basket cleared.", "Payment");

    navigation.replace("Tracking", { orderId: route.params.orderId });
  }

  if (busy && !ready) return <Loading />;

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 18, fontWeight: "700" }}>Checkout</Text>
      <Text style={{ opacity: 0.7 }}>Order: {route.params.orderId}</Text>

      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="Email (optional)"
        keyboardType="email-address"
        autoCapitalize="none"
        style={{
          marginTop: 10,
          borderWidth: 1,
          borderColor: "rgba(0,0,0,0.10)",
          borderRadius: 14,
          paddingHorizontal: 12,
          paddingVertical: 10
        }}
      />

      <Pressable
        onPress={pay}
        disabled={!ready}
        style={{
          marginTop: 10,
          paddingVertical: 14,
          borderRadius: 16,
          alignItems: "center",
          backgroundColor: ready ? "black" : "rgba(0,0,0,0.2)"
        }}
      >
        <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>Pay with Stripe</Text>
      </Pressable>
    </View>
  );
}
