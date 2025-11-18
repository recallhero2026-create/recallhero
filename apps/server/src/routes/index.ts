import { Router } from 'express';
import authRouter from './auth';
import productsRouter from './products';
import ocrRouter from './ocr';
import alertsRouter from './alerts';
import lookupRouter from './lookup';
import wishlistRouter from './wishlist';
import householdRouter from './household';
import usersRouter from './users';

const router = Router();

router.use('/auth', authRouter);
router.use('/', productsRouter);
router.use('/ocr', ocrRouter);
router.use('/alerts', alertsRouter);
router.use('/', lookupRouter);
router.use('/wishlist', wishlistRouter);
router.use('/household', householdRouter);
router.use('/users', usersRouter);

export default router;
