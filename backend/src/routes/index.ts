import { Router } from 'express';
import ready from './ready';
import live from './live';

const router = Router();

router.get('/ready', ready);
router.get('/live', live);

export default router;
