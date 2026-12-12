import { z } from 'zod';
import { MAX_QUANTITY } from '../constants';

export const saveOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string({ error: 'productId must be a string' }).trim().min(1, 'productId is required'),
        quantity: z
          .number({ error: 'quantity must be a number' })
          .int('quantity must be a whole number')
          .positive('quantity must be greater than 0')
          .max(MAX_QUANTITY, `quantity must be at most ${MAX_QUANTITY}`)
      })
    )
    .min(1, 'An order must contain at least one item')
});

export type SaveOrderPayload = z.infer<typeof saveOrderSchema>;
