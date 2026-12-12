// Mirrors the backend response shapes. All amounts are integer cents.
export type Product = {
  id: string;
  name: string;
  // Integer cents (EUR)
  price: number;
};

export type OrderItem = {
  productId: string;
  productName: string;
  // Integer cents (EUR)
  price: number;
  quantity: number;
  lineTotalCents: number;
};

export type Order = {
  id: string;
  number: string;
  customer: { id: string; name: string };
  currency: string;
  items: OrderItem[];
  totalCents: number;
  updatedAt: string;
};

export type OrderItemInput = {
  productId: string;
  quantity: number;
};

// What the user is editing. The quantity is kept as typed so invalid input can be shown and validated.
export type DraftItem = {
  productId: string;
  quantityInput: string;
};
