import { Router } from 'express';
import { statsController } from '../controllers/statsController.js';
import { authenticate, requireAdmin } from '../middlewares/authMiddleware.js';

const router = Router();

/**
 * @route   GET /api/v1/stats/dashboard
 * @desc    Get dashboard statistics
 * @access  Private (Admin only)
 */
router.get('/dashboard', authenticate, requireAdmin, statsController.getDashboardStats);

export default router;
