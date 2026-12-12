// The API contract is owned by the backend; import types only, so no backend code ends up in the bundle
export type { Order, OrderItem, OrderItemInput, Product } from '../../backend/src/types/order';

// What the user is editing. The quantity is kept as typed so invalid input can be shown and validated.
export type DraftItem = {
  productId: string;
  quantityInput: string;
};
