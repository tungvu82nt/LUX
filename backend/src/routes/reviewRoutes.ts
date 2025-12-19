import { Router } from 'express';
import reviewController from '../controllers/reviewController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = Router();

// Public routes
router.get('/product/:productId', reviewController.getProductReviews);
router.get('/:id', reviewController.getReviewById);

// Protected routes (requires authentication)
router.use(authMiddleware);

// Customer routes
router.post('/', reviewController.createReview);
router.get('/product/:productId/check-status', reviewController.checkUserReviewStatus);
router.put('/:id', reviewController.updateReview);
router.delete('/:id', reviewController.deleteReview);

// Admin routes
router.get('/admin/all', authMiddleware(['admin', 'super_admin']), reviewController.getAllReviews);

export default router;
