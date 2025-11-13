import { Router } from 'express';
import authRouter from './auth';
import productsRouter from './products';
import ocrRouter from './ocr';
import alertsRouter from './alerts';
import lookupRouter from './lookup';

const router = Router();

router.use('/auth', authRouter);
router.use('/', productsRouter);
router.use('/ocr', ocrRouter);
router.use('/alerts', alertsRouter);
router.use('/', lookupRouter);

export default router;
