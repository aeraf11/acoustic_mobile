import React, { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { io } from "socket.io-client";

import type { RootStackParamList } from "../App";
import { REALTIME_URL } from "../config";
import { emitTracking } from "../api";
import Card from "../ui/Card";

type Props = NativeStackScreenProps<RootStackParamList, "Tracking">;
type TrackEvent = { at: string; payload: any };

export default function TrackingScreen({ route }: Props) {
  const [events, setEvents] = useState<TrackEvent[]>([]);

  const socket = useMemo(() => io(REALTIME_URL, { transports: ["websocket"] }), []);

  useEffect(() => {
    const orderId = route.params.orderId;
    socket.emit("order:join", { orderId });
    socket.on("tracking:update", (payload) => {
      setEvents((prev) => [{ at: new Date().toISOString(), payload }, ...prev]);
    });
    return () => socket.disconnect();
  }, [route.params.orderId]);

  async function sendTestUpdate() {
    await emitTracking(route.params.orderId, { type: "status", status: "DriverAssigned" });
  }

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Card>
        <Text style={{ fontSize: 18, fontWeight: "700" }}>Realtime tracking</Text>
        <Text style={{ marginTop: 6, opacity: 0.7 }}>Order: {route.params.orderId}</Text>
        <Pressable onPress={sendTestUpdate} style={{ paddingVertical: 12 }}>
          <Text style={{ fontSize: 16 }}>Send test update</Text>
        </Pressable>
      </Card>

      <Text style={{ fontSize: 16, fontWeight: "600" }}>Latest updates</Text>

      {events.slice(0, 12).map((e, idx) => (
        <Card key={idx}>
          <Text style={{ opacity: 0.6 }}>{e.at}</Text>
          <Text style={{ marginTop: 6 }}>{JSON.stringify(e.payload)}</Text>
        </Card>
      ))}

      {!events.length ? <Text style={{ opacity: 0.65 }}>No updates yet. Tap “Send test update”.</Text> : null}
    </View>
  );
}
