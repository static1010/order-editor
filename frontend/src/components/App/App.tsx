import { useEffect } from 'react';
import { useGetOrderQuery, useGetProductsQuery } from '../../api';
import { useAppDispatch, useAppSelector } from '../../store';
import { orderReceived } from '../../store/slices/draft-order-slice';
import { getErrorMessage } from '../../utils/error-message';
import OrderEditor from '../OrderEditor/OrderEditor';
import utilities from '../../styles/utilities.scss';
import styles from './App.scss';

function App() {
  const dispatch = useAppDispatch();
  const productsQuery = useGetProductsQuery();
  const orderQuery = useGetOrderQuery();
  const isDraftLoaded = useAppSelector((state) => state.draftOrder.isLoaded);

  useEffect(() => {
    if (orderQuery.data) {
      dispatch(orderReceived(orderQuery.data));
    }
  }, [dispatch, orderQuery.data]);

  const loadError = productsQuery.error ?? orderQuery.error;

  return (
    <main className={styles.page}>
      <h1>Dealer Order</h1>
      {loadError ? (
        <div role="alert" className={utilities.errorBox}>
          <p>{getErrorMessage(loadError, 'The order could not be loaded.')}</p>
          <button
            type="button"
            onClick={() => {
              productsQuery.refetch();
              orderQuery.refetch();
            }}
          >
            Retry
          </button>
        </div>
      ) : !productsQuery.data || !orderQuery.data || !isDraftLoaded ? (
        <p role="status">Loading order…</p>
      ) : (
        <OrderEditor order={orderQuery.data} products={productsQuery.data} />
      )}
    </main>
  );
}

export default App;
