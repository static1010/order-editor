import type { DraftItem } from '../types';

export const MAX_QUANTITY = 999;
export const QUANTITY_ERROR = `Quantity must be a whole number from 1 to ${MAX_QUANTITY}.`;
export const EMPTY_ORDER_ERROR = 'Add at least one product before saving.';

export function parseQuantity(input: string): number | null {
  const trimmed = input.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }
  const quantity = Number(trimmed);
  if (quantity < 1 || quantity > MAX_QUANTITY) {
    return null;
  }
  return quantity;
}

export type DraftValidation = {
  isValid: boolean;
  itemErrors: Record<string, string>;
  orderError: string | null;
};

export function validateDraft(items: DraftItem[]): DraftValidation {
  const itemErrors: Record<string, string> = {};
  for (const item of items) {
    if (parseQuantity(item.quantityInput) === null) {
      itemErrors[item.productId] = QUANTITY_ERROR;
    }
  }
  const orderError = items.length === 0 ? EMPTY_ORDER_ERROR : null;
  return {
    isValid: orderError === null && Object.keys(itemErrors).length === 0,
    itemErrors,
    orderError
  };
}
