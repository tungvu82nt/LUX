import { Router } from 'express';
import settingsController from '../controllers/settingsController.js';
import { authenticate, requireAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

// Store Settings
router.get('/store', settingsController.getStoreSettings);
router.put('/store', authenticate, requireAdmin, settingsController.updateStoreSettings);

// Payment Settings
router.get('/payment', settingsController.getPaymentSettings);
router.put('/payment', authenticate, requireAdmin, settingsController.updatePaymentSettings);

// Shipping Settings
router.get('/shipping', settingsController.getShippingSettings);
router.put('/shipping', authenticate, requireAdmin, settingsController.updateShippingSettings);

export default router;
