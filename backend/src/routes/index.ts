import { Router } from 'express';
import ready from './ready';
import live from './live';
import api from './api';

const router = Router();

router.get('/ready', ready);
router.get('/live', live);
router.use('/api', api);

export default router;
