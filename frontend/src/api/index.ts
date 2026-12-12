import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Order, OrderItemInput, Product } from '../types';

export const SIMULATE_FAILURE_HEADER = 'x-simulate-failure';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: `${window.location.origin}/api` }),
  endpoints: (builder) => ({
    getProducts: builder.query<Product[], void>({
      query: () => '/products',
      transformResponse: (response: { products: Product[] }) => response.products
    }),
    getOrder: builder.query<Order, void>({
      query: () => '/order',
      transformResponse: (response: { order: Order }) => response.order
    }),
    saveOrder: builder.mutation<Order, { items: OrderItemInput[]; simulateFailure: boolean }>({
      query: ({ items, simulateFailure }) => ({
        url: '/order',
        method: 'PUT',
        body: { items },
        headers: simulateFailure ? { [SIMULATE_FAILURE_HEADER]: 'true' } : {}
      }),
      transformResponse: (response: { order: Order }) => response.order
    })
  })
});

export const { useGetProductsQuery, useGetOrderQuery, useSaveOrderMutation } = api;
