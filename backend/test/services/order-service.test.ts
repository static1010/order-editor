import { buildOrder, getOrder, mergeDuplicateItems, saveOrder } from '../../src/services/order-service';
import { clearSavedOrder } from '../../src/store/order-store';
import { OrderValidationError, SimulatedSaveFailureError } from '../../src/utils/errors';

describe('order-service', () => {
  beforeEach(() => {
    clearSavedOrder();
  });

  it('seeds the dealer order with its initial items and total', () => {
    const order = getOrder();

    expect(order.customer.name).toBe('Autohaus Nord GmbH');
    expect(order.items.map((item) => [item.productId, item.quantity])).toEqual([
      ['p-001', 4],
      ['p-003', 1]
    ]);
    expect(order.totalPrice).toBe(4 * 8900 + 6450);
  });

  it('calculates line totals and the order total from the catalog prices', () => {
    const order = buildOrder([
      { productId: 'p-001', quantity: 4 },
      { productId: 'p-007', quantity: 3 }
    ]);

    expect(order.items.map((item) => item.lineTotalCents)).toEqual([4 * 8900, 3 * 2490]);
    expect(order.totalPrice).toBe(4 * 8900 + 3 * 2490);
  });

  it('merges duplicate products by summing their quantities', () => {
    expect(
      mergeDuplicateItems([
        { productId: 'p-001', quantity: 1 },
        { productId: 'p-002', quantity: 1 },
        { productId: 'p-001', quantity: 2 }
      ])
    ).toEqual([
      { productId: 'p-001', quantity: 3 },
      { productId: 'p-002', quantity: 1 }
    ]);
  });

  it('rejects unknown products and keeps the saved order unchanged', async () => {
    const before = getOrder();

    await expect(saveOrder([{ productId: 'does-not-exist', quantity: 1 }])).rejects.toBeInstanceOf(
      OrderValidationError
    );
    expect(getOrder()).toBe(before);
  });

  it('rejects merged duplicates above the maximum quantity and keeps the saved order unchanged', async () => {
    const before = getOrder();

    await expect(
      saveOrder([
        { productId: 'p-001', quantity: 999 },
        { productId: 'p-001', quantity: 1 }
      ])
    ).rejects.toBeInstanceOf(OrderValidationError);
    expect(getOrder()).toBe(before);
  });

  it('keeps the saved order unchanged when the save fails, and a retry succeeds', async () => {
    const before = getOrder();
    const items = [{ productId: 'p-006', quantity: 1 }];

    await expect(saveOrder(items, { simulateFailure: true })).rejects.toBeInstanceOf(SimulatedSaveFailureError);
    expect(getOrder()).toBe(before);

    const saved = await saveOrder(items);
    expect(getOrder()).toBe(saved);
    expect(saved.totalPrice).toBe(38900);
  });
});
