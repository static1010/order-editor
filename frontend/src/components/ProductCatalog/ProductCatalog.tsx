import { useRef, useState } from 'react';
import { useAppDispatch } from '../../store';
import { productAdded } from '../../store/slices/draft-order-slice';
import { formatCents } from '../../utils/money';
import styles from './ProductCatalog.scss';
import type { Product } from '../../types';

type Props = {
  products: Product[];
};

function ProductCatalog({ products }: Props) {
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const term = search.trim().toLowerCase();
  const visibleProducts = term ? products.filter((product) => product.name.toLowerCase().includes(term)) : products;

  return (
    <section aria-labelledby="catalog-heading" className={styles.catalog}>
      <h2 id="catalog-heading">Products</h2>
      <label htmlFor="product-search">Search products</label>
      <input
        id="product-search"
        ref={searchRef}
        type="search"
        placeholder="Search by name…"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {visibleProducts.length === 0 ? (
        <p role="status">No products match “{search.trim()}”.</p>
      ) : (
        <ul className={styles.productList}>
          {visibleProducts.map((product) => (
            <li key={product.id}>
              <span>{product.name}</span>
              <span className={styles.price}>{formatCents(product.price)}</span>
              <button
                type="button"
                aria-label={`Add ${product.name}`}
                onClick={() => {
                  dispatch(productAdded(product.id));
                  searchRef.current?.focus();
                }}
              >
                Add
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default ProductCatalog;
