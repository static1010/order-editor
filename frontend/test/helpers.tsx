import { render } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { Provider } from 'react-redux';
import { createStore } from '../src/store';
import type { PropsWithChildren, ReactElement } from 'react';
import type { Order, Product } from '../src/types';

export const API = 'http://localhost:8833/api';

export const PRODUCTS: Product[] = [
  { id: 'p-001', name: 'Winter Tyre 205/55 R16', price: 8900 },
  { id: 'p-003', name: 'Front Brake Pad Set', price: 6450 },
  { id: 'p-007', name: 'Wiper Blade Set', price: 2490 }
];

export const ORDER: Order = {
  id: 'o-001',
  number: 'ORD-2026-0001',
  customer: { id: 'c-001', name: 'Autohaus Nord GmbH' },
  currency: 'EUR',
  items: [
    {
      productId: 'p-001',
      productName: 'Winter Tyre 205/55 R16',
      price: 8900,
      quantity: 4,
      lineTotalCents: 35600
    }
  ],
  totalPrice: 35600,
  updatedAt: '2026-12-08T10:00:00.000Z'
};

// Builds the order the real backend would return for the given items
export function buildOrder(items: { productId: string; quantity: number }[]): Order {
  const orderItems = items.map(({ productId, quantity }) => {
    const product = PRODUCTS.find((candidate) => candidate.id === productId)!;
    return {
      productId,
      productName: product.name,
      price: product.price,
      quantity,
      lineTotalCents: product.price * quantity
    };
  });
  return { ...ORDER, items: orderItems, totalPrice: orderItems.reduce((sum, item) => sum + item.lineTotalCents, 0) };
}

export const mockServer = setupServer(
  http.get(`${API}/products`, () => HttpResponse.json({ products: PRODUCTS })),
  http.get(`${API}/order`, () => HttpResponse.json({ order: ORDER }))
);

beforeAll(() => mockServer.listen({ onUnhandledRequest: 'error' }));
afterEach(() => mockServer.resetHandlers());
afterAll(() => mockServer.close());

export function renderWithProviders(ui: ReactElement) {
  const store = createStore();
  function Wrapper({ children }: PropsWithChildren) {
    return <Provider store={store}>{children}</Provider>;
  }
  return { store, ...render(ui, { wrapper: Wrapper }) };
}

export { http, HttpResponse };
