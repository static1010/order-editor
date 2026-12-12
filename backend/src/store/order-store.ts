import type { Order } from '../types/order';

// The last successfully saved order. Lives in memory only and resets when the process restarts.
let savedOrder: Order | undefined;

export function getSavedOrder(): Order | undefined {
  return savedOrder;
}

// Replaces the whole order in one assignment, so a failed save can never leave a half-written order behind
export function setSavedOrder(order: Order): Order {
  const frozenOrder = Object.freeze({ ...order, items: Object.freeze([...order.items]) as Order['items'] });
  savedOrder = frozenOrder;
  return frozenOrder;
}

export function clearSavedOrder(): void {
  savedOrder = undefined;
}
