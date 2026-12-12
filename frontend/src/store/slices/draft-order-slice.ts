import { createSlice } from '@reduxjs/toolkit';
import { parseQuantity } from '../../utils/validate-draft';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { DraftItem, Order } from '../../types';

export type DraftOrderState = {
  isLoaded: boolean;
  items: DraftItem[];
  baseline: DraftItem[];
};

const initialState: DraftOrderState = {
  isLoaded: false,
  items: [],
  baseline: []
};

function toDraftItems(order: Order): DraftItem[] {
  return order.items.map((item) => ({ productId: item.productId, quantityInput: String(item.quantity) }));
}

const draftOrderSlice = createSlice({
  name: 'draftOrder',
  initialState,
  reducers: {
    // Used both after the initial load and after a successful save
    orderReceived(state, action: PayloadAction<Order>) {
      const items = toDraftItems(action.payload);
      state.isLoaded = true;
      state.items = items;
      state.baseline = items;
    },
    productAdded(state, action: PayloadAction<string>) {
      const existing = state.items.find((item) => item.productId === action.payload);
      if (!existing) {
        state.items.push({ productId: action.payload, quantityInput: '1' });
        return;
      }
      const quantity = parseQuantity(existing.quantityInput);
      existing.quantityInput = String(quantity === null ? 1 : quantity + 1);
    },
    quantityChanged(state, action: PayloadAction<{ productId: string; quantityInput: string }>) {
      const item = state.items.find((candidate) => candidate.productId === action.payload.productId);
      if (item) {
        item.quantityInput = action.payload.quantityInput;
      }
    },
    itemRemoved(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.productId !== action.payload);
    },
    changesDiscarded(state) {
      state.items = state.baseline;
    }
  }
});

export const { orderReceived, productAdded, quantityChanged, itemRemoved, changesDiscarded } = draftOrderSlice.actions;

export function selectIsDirty(state: { draftOrder: DraftOrderState }): boolean {
  const { items, baseline } = state.draftOrder;
  if (items.length !== baseline.length) {
    return true;
  }
  return items.some(
    (item, index) =>
      item.productId !== baseline[index].productId || item.quantityInput.trim() !== baseline[index].quantityInput
  );
}

export default draftOrderSlice.reducer;
