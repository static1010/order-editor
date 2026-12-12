import { Router } from 'express';
import getProducts from './get-products';
import getOrder from './get-order';
import saveOrder from './save-order';

const router = Router();

router.get('/products', getProducts);
router.get('/order', getOrder);
router.put('/order', saveOrder);

export default router;
