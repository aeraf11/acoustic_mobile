import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "./config";
import type { CartResponse, Category, Product, CreateOrderResponse } from "./types";

export const api = axios.create({ baseURL: API_BASE_URL, timeout: 20000 });

const CART_KEY = "cartId";

export async function getOrCreateCartId(): Promise<string> {
  const existing = await AsyncStorage.getItem(CART_KEY);
  if (existing) return existing;

  const res = await api.post("/api/cart");
  const cartId = res.data.cartId as string;
  await AsyncStorage.setItem(CART_KEY, cartId);
  return cartId;
}

// NEW helper: ensures cart exists, recreates if API says it's missing
export async function ensureCartId(): Promise<string> {
  const cartId = await getOrCreateCartId();
  try {
    await api.get(`/api/cart/${cartId}`);
    return cartId;
  } catch (e: any) {
    // cart not found or invalid -> recreate
    await AsyncStorage.removeItem(CART_KEY);
    const res = await api.post("/api/cart");
    const newId = res.data.cartId as string;
    await AsyncStorage.setItem(CART_KEY, newId);
    return newId;
  }
}

export async function clearCartId(): Promise<void> {
  await AsyncStorage.removeItem(CART_KEY);
}

export async function fetchCategories(): Promise<Category[]> {
  const r = await api.get("/api/categories");
  return r.data;
}

export async function fetchProducts(params?: { categorySlug?: string; q?: string }): Promise<Product[]> {
  const r = await api.get("/api/products", { params });
  return r.data;
}

export async function fetchCart(cartId: string): Promise<CartResponse> {
  const r = await api.get(`/api/cart/${cartId}`);
  return r.data;
}

export async function upsertCartItem(cartId: string, productId: number, quantity: number): Promise<void> {
  await api.post(`/api/cart/${cartId}/items`, { productId, quantity });
}

export async function createOrder(cartId: string): Promise<CreateOrderResponse> {
  const r = await api.post(`/api/checkout/create-order`, { cartId });
  return r.data;
}

export async function createPaymentIntent(orderId: string): Promise<{ clientSecret: string; paymentIntentId: string }> {
  const r = await api.post(`/api/checkout/create-payment-intent`, { orderId });
  return r.data;
}

export async function emitTracking(orderId: string, payload: any): Promise<void> {
  await api.post(`/api/checkout/${orderId}/emit-status`, payload);
}

export async function clearCartServer(cartId: string): Promise<void> {
  await api.delete(`/api/cart/${cartId}`);
}

