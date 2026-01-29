import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StripeProvider } from "@stripe/stripe-react-native";
import { STRIPE_PUBLISHABLE_KEY } from "./config";
import { CartProvider } from "./state/CartContext";

import CategoriesScreen from "./screens/CategoriesScreen";
import ProductListScreen from "./screens/ProductListScreen";
import ProductDetailsScreen from "./screens/ProductDetailsScreen";
import BasketScreen from "./screens/BasketScreen";
import CheckoutScreen from "./screens/CheckoutScreen";
import TrackingScreen from "./screens/TrackingScreen";

export type RootStackParamList = {
  Categories: undefined;
  Products: { categorySlug?: string; categoryName?: string };
  Product: { productId: number };
  Basket: undefined;
  Checkout: { orderId: string };
  Tracking: { orderId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
      <CartProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShadowVisible: false }}>
            <Stack.Screen name="Categories" component={CategoriesScreen} options={{ title: "Shop" }} />
            <Stack.Screen name="Products" component={ProductListScreen} options={{ title: "Products" }} />
            <Stack.Screen name="Product" component={ProductDetailsScreen} options={{ title: "Details" }} />
            <Stack.Screen name="Basket" component={BasketScreen} options={{ title: "Basket" }} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: "Checkout" }} />
            <Stack.Screen name="Tracking" component={TrackingScreen} options={{ title: "Tracking" }} />
          </Stack.Navigator>
        </NavigationContainer>
      </CartProvider>
    </StripeProvider>
  );
}
