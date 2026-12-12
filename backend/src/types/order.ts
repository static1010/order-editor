export type Product = {
  id: string;
  name: string;
  // Integer cents (EUR)
  price: number;
};

export type Customer = {
  id: string;
  name: string;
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
  customer: Customer;
  currency: string;
  items: OrderItem[];
  // Integer cents (EUR)
  totalPrice: number;
  updatedAt: string;
};

export type OrderItemInput = {
  productId: string;
  quantity: number;
};

export type ValidationErrorDetail = {
  field: string;
  message: string;
};
