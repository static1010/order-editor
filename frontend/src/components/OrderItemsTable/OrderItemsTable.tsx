import { useAppDispatch } from '../../store';
import { itemRemoved, quantityChanged } from '../../store/slices/draft-order-slice';
import { formatCents } from '../../utils/money';
import { parseQuantity } from '../../utils/validate-draft';
import utilities from '../../styles/utilities.scss';
import styles from './OrderItemsTable.scss';
import type { DraftItem, Product } from '../../types';

type Props = {
  items: DraftItem[];
  productsById: Map<string, Product>;
  itemErrors: Record<string, string>;
};

function OrderItemsTable({ items, productsById, itemErrors }: Props) {
  const dispatch = useAppDispatch();

  if (items.length === 0) {
    return (
      <section aria-labelledby="items-heading" className={styles.items}>
        <h2 id="items-heading">Order items</h2>
        <p className={styles.emptyState}>This order has no items yet. Add a product from the list.</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="items-heading" className={styles.items}>
      <h2 id="items-heading">Order items</h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Unit price</th>
            <th scope="col">Quantity</th>
            <th scope="col">Line total</th>
            <th scope="col">
              <span className={utilities.visuallyHidden}>Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const product = productsById.get(item.productId);
            const name = product?.name ?? item.productId;
            const quantity = parseQuantity(item.quantityInput);
            const error = itemErrors[item.productId];
            const inputId = `quantity-${item.productId}`;
            const errorId = `${inputId}-error`;

            return (
              <tr key={item.productId}>
                <th scope="row">{name}</th>
                <td>{product ? formatCents(product.price) : '—'}</td>
                <td>
                  <label htmlFor={inputId} className={utilities.visuallyHidden}>
                    Quantity for {name}
                  </label>
                  <input
                    id={inputId}
                    className={styles.quantityInput}
                    type="text"
                    inputMode="numeric"
                    value={item.quantityInput}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? errorId : undefined}
                    onChange={(event) =>
                      dispatch(quantityChanged({ productId: item.productId, quantityInput: event.target.value }))
                    }
                  />
                  {error && (
                    <p id={errorId} className={utilities.fieldError}>
                      {error}
                    </p>
                  )}
                </td>
                <td>{product && quantity !== null ? formatCents(product.price * quantity) : '—'}</td>
                <td>
                  <button
                    type="button"
                    aria-label={`Remove ${name}`}
                    onClick={() => dispatch(itemRemoved(item.productId))}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

export default OrderItemsTable;
