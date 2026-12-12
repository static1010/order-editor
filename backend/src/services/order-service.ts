import config from '../config';
import { CURRENCY, MAX_QUANTITY } from '../constants';
import { CUSTOMER, INITIAL_ITEMS, ORDER_ID, ORDER_NUMBER, PRODUCTS } from '../data/seed';
import { getSavedOrder, setSavedOrder } from '../store/order-store';
import { OrderValidationError, SimulatedSaveFailureError } from '../utils/errors';
import type { Order, OrderItem, OrderItemInput, Product, ValidationErrorDetail } from '../types/order';

const productsById = new Map(PRODUCTS.map((product) => [product.id, product]));

export function getProducts(): readonly Product[] {
  return PRODUCTS;
}

export function getOrder(): Order {
  const savedOrder = getSavedOrder();
  if (savedOrder) {
    return savedOrder;
  }

  return setSavedOrder(buildOrder(INITIAL_ITEMS));
}

// Duplicate product IDs are merged into one line by summing their quantities, keeping the first position
export function mergeDuplicateItems(items: readonly OrderItemInput[]): OrderItemInput[] {
  const quantities = new Map<string, number>();
  for (const item of items) {
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }
  return [...quantities.entries()].map(([productId, quantity]) => ({ productId, quantity }));
}

export function findUnknownProducts(items: readonly OrderItemInput[]): ValidationErrorDetail[] {
  return items.flatMap((item, index) => {
    if (productsById.has(item.productId)) {
      return [];
    }
    return [{ field: `items.${index}.productId`, message: `Unknown product "${item.productId}"` }];
  });
}

// The schema checks each line, but merged duplicate lines can still add up to more than the maximum
export function findQuantitiesOverMax(items: readonly OrderItemInput[]): ValidationErrorDetail[] {
  return items.flatMap((item, index) => {
    if (item.quantity <= MAX_QUANTITY) {
      return [];
    }
    return [
      {
        field: `items.${index}.quantity`,
        message: `Total quantity for "${item.productId}" must be at most ${MAX_QUANTITY}`
      }
    ];
  });
}

// Prices and totals always come from the server catalog, never from the client
export function buildOrder(items: readonly OrderItemInput[]): Order {
  const orderItems: OrderItem[] = items.map(({ productId, quantity }) => {
    const product = productsById.get(productId);
    if (!product) {
      throw new OrderValidationError([{ field: 'productId', message: `Unknown product "${productId}"` }]);
    }
    return {
      productId,
      productName: product.name,
      price: product.price,
      quantity,
      lineTotalCents: product.price * quantity
    };
  });

  return {
    id: ORDER_ID,
    number: ORDER_NUMBER,
    customer: CUSTOMER,
    currency: CURRENCY,
    items: orderItems,
    totalCents: orderItems.reduce((sum, item) => sum + item.lineTotalCents, 0),
    updatedAt: new Date().toISOString()
  };
}

type SaveOptions = {
  simulateFailure?: boolean;
};

export async function saveOrder(items: readonly OrderItemInput[], options: SaveOptions = {}): Promise<Order> {
  const unknownProducts = findUnknownProducts(items);
  if (unknownProducts.length > 0) {
    throw new OrderValidationError(unknownProducts);
  }

  const mergedItems = mergeDuplicateItems(items);
  const overMax = findQuantitiesOverMax(mergedItems);
  if (overMax.length > 0) {
    throw new OrderValidationError(overMax);
  }

  const nextOrder = buildOrder(mergedItems);

  if (config.saveDelayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, config.saveDelayMs));
  }

  if (options.simulateFailure) {
    throw new SimulatedSaveFailureError();
  }

  return setSavedOrder(nextOrder);
}
