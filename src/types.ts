export type Category = { id: number; name: string; slug: string };

export type ProductImage = { id: number; url: string; sortOrder: number };

export type Product = {
  id: number;
  categoryId: number;
  name: string;
  description?: string | null;
  priceCents: number;
  currency: string;
  stock: number;
  images?: ProductImage[];
};

export type CartItem = {
  id: number;
  cartId: string;
  productId: number;
  quantity: number;
  unitPriceCents: number;
  currency: string;
};

export type CartResponse = { cartId: string; items: CartItem[] };

export type CreateOrderResponse = { orderId: string; amountCents: number; currency: string };
