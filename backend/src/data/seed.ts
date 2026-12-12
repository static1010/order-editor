import type { Customer, OrderItemInput, Product } from '../types/order';

export const PRODUCTS: readonly Product[] = Object.freeze([
  { id: 'p-001', name: 'Winter Tyre 205/55 R16', price: 8900 },
  { id: 'p-002', name: 'Alloy Wheel 17"', price: 21900 },
  { id: 'p-003', name: 'Front Brake Pad Set', price: 6450 },
  { id: 'p-004', name: 'Engine Oil 5W-30 (5 L)', price: 4290 },
  { id: 'p-005', name: 'All-Weather Floor Mat Set', price: 5990 },
  { id: 'p-006', name: 'Roof Box 420 L', price: 38900 },
  { id: 'p-007', name: 'Wiper Blade Set', price: 2490 },
  { id: 'p-008', name: 'Child Car Seat (ISOFIX)', price: 18900 }
]);

export const CUSTOMER: Customer = Object.freeze({ id: 'c-001', name: 'Autohaus Nord GmbH' });

export const ORDER_ID = 'o-001';
export const ORDER_NUMBER = 'ORD-2026-0001';

export const INITIAL_ITEMS: readonly OrderItemInput[] = Object.freeze([
  { productId: 'p-001', quantity: 4 },
  { productId: 'p-003', quantity: 1 }
]);
