import { useState } from 'react';
import { useSaveOrderMutation } from '../../api';
import { useAppDispatch, useAppSelector } from '../../store';
import { changesDiscarded, orderReceived, selectIsDirty } from '../../store/slices/draft-order-slice';
import { getErrorMessage } from '../../utils/error-message';
import { formatCents } from '../../utils/money';
import { parseQuantity, validateDraft } from '../../utils/validate-draft';
import OrderItemsTable from '../OrderItemsTable/OrderItemsTable';
import ProductCatalog from '../ProductCatalog/ProductCatalog';
import SaveBar from '../SaveBar/SaveBar';
import utilities from '../../styles/utilities.scss';
import styles from './OrderEditor.scss';
import type { Order, Product } from '../../types';

type Props = {
  order: Order;
  products: Product[];
};

export type SaveStatus = { type: 'success' | 'error'; message: string } | null;

function OrderEditor({ order, products }: Props) {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.draftOrder.items);
  const isDirty = useAppSelector(selectIsDirty);
  const [saveOrder, { isLoading: isSaving }] = useSaveOrderMutation();
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(null);
  const [simulateFailure, setSimulateFailure] = useState(false);

  const validation = validateDraft(items);
  const productsById = new Map(products.map((product) => [product.id, product]));
  // Live preview while editing; the server recalculates the real totals on save
  const totalCents = items.reduce((sum, item) => {
    const product = productsById.get(item.productId);
    const quantity = parseQuantity(item.quantityInput);
    if (!product || quantity === null) {
      return sum;
    }
    return sum + product.price * quantity;
  }, 0);

  async function handleSave() {
    setSaveStatus(null);
    try {
      const savedOrder = await saveOrder({
        items: items.map((item) => ({ productId: item.productId, quantity: parseQuantity(item.quantityInput) ?? 0 })),
        simulateFailure
      }).unwrap();
      dispatch(orderReceived(savedOrder));
      setSaveStatus({ type: 'success', message: 'Order saved.' });
    } catch (error) {
      // The draft stays untouched, so the user can retry right away
      setSaveStatus({ type: 'error', message: getErrorMessage(error, 'Saving the order failed. Please try again.') });
    }
  }

  return (
    <>
      <section aria-label="Order details" className={styles.header}>
        <p>
          <strong>Order:</strong> {order.number}
        </p>
        <p>
          <strong>Customer:</strong> {order.customer.name}
        </p>
      </section>

      {/* Editing is locked while a save is in flight, so what is shown always matches what was sent */}
      <fieldset disabled={isSaving} className={styles.editor}>
        <legend className={utilities.visuallyHidden}>Edit order</legend>
        <ProductCatalog products={products} />
        <OrderItemsTable items={items} productsById={productsById} itemErrors={validation.itemErrors} />
      </fieldset>

      <SaveBar
        totalCentsLabel={formatCents(totalCents)}
        hasInvalidLines={Object.keys(validation.itemErrors).length > 0}
        isDirty={isDirty}
        isSaving={isSaving}
        validation={validation}
        saveStatus={isDirty && saveStatus?.type === 'success' ? null : saveStatus}
        simulateFailure={simulateFailure}
        onSimulateFailureChange={setSimulateFailure}
        onSave={handleSave}
        onDiscard={() => {
          setSaveStatus(null);
          dispatch(changesDiscarded());
        }}
      />
    </>
  );
}

export default OrderEditor;
