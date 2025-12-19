import { Request, Response } from 'express';
import { z } from 'zod';
import reviewService from '../services/reviewService.js';
import socketService from '../services/socketService.js';
import logger from '../utils/logger.js';
import { formatZodErrors } from '../utils/errorUtils.js';

// Review validation schemas
const createReviewSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  rating: z.number().int().min(1).max(5, 'Rating must be between 1 and 5'),
  review: z.string().min(10, 'Review must be at least 10 characters long').max(1000, 'Review must be less than 1000 characters'),
});

const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5, 'Rating must be between 1 and 5').optional(),
  review: z.string().min(10, 'Review must be at least 10 characters long').max(1000, 'Review must be less than 1000 characters').optional(),
  isApproved: z.boolean().optional(),
});

const getReviewsQuerySchema = z.object({
  page: z.string().optional().transform((val) => parseInt(val || '1', 10)).pipe(z.number().min(1)),
  limit: z.string().optional().transform((val) => parseInt(val || '10', 10)).pipe(z.number().min(1).max(100)),
});

class ReviewController {
  /**
   * Create a new product review
   */
  async createReview(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { productId, rating, review } = createReviewSchema.parse(req.body);

      // Check if user has already reviewed this product
      const hasReviewed = await reviewService.userHasReviewed(productId, userId);
      if (hasReviewed) {
        return res.status(400).json({
          success: false,
          error: { message: 'You have already reviewed this product' },
        });
      }

      const newReview = await reviewService.createReview({
        productId,
        userId,
        rating,
        review,
      });

      // Send notification to admins about new review
      socketService.notifyNewReview(newReview);

      res.status(201).json({
        success: true,
        message: 'Review created successfully',
        data: newReview,
      });
    } catch (error: any) {
      logger.error('Error creating review', { error, userId: req.user?.userId });
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: { message: 'Validation error', details: formatZodErrors(error) },
        });
      }

      res.status(500).json({
        success: false,
        error: { message: 'Failed to create review' },
      });
    }
  }

  /**
   * Get reviews for a specific product
   */
  async getProductReviews(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      const query = getReviewsQuerySchema.parse(req.query);

      const result = await reviewService.getProductReviews(
        productId,
        query.page,
        query.limit
      );

      res.json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      logger.error('Error getting product reviews', { error, productId: req.params.productId });
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: { message: 'Validation error', details: formatZodErrors(error) },
        });
      }

      res.status(500).json({
        success: false,
        error: { message: 'Failed to get product reviews' },
      });
    }
  }

  /**
   * Get a single review by ID
   */
  async getReviewById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      
      const review = await reviewService.getReviewById(id);
      if (!review) {
        return res.status(404).json({
          success: false,
          error: { message: 'Review not found' },
        });
      }

      res.json({
        success: true,
        data: review,
      });
    } catch (error: any) {
      logger.error('Error getting review by ID', { error, reviewId: req.params.id });
      
      res.status(500).json({
        success: false,
        error: { message: 'Failed to get review' },
      });
    }
  }

  /**
   * Update a review
   */
  async updateReview(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;
      const updateData = updateReviewSchema.parse(req.body);

      // Get the review first to check ownership or admin access
      const review = await reviewService.getReviewById(id);
      if (!review) {
        return res.status(404).json({
          success: false,
          error: { message: 'Review not found' },
        });
      }

      // Check if user is the owner or an admin
      if (review.userId !== userId && req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
        return res.status(403).json({
          success: false,
          error: { message: 'You do not have permission to update this review' },
        });
      }

      // Only admins can update isApproved field
      if ('isApproved' in updateData && req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
        return res.status(403).json({
          success: false,
          error: { message: 'You do not have permission to change approval status' },
        });
      }

      const updatedReview = await reviewService.updateReview(id, updateData);
      if (!updatedReview) {
        return res.status(404).json({
          success: false,
          error: { message: 'Review not found' },
        });
      }

      res.json({
        success: true,
        message: 'Review updated successfully',
        data: updatedReview,
      });
    } catch (error: any) {
      logger.error('Error updating review', { error, reviewId: req.params.id, userId: req.user?.userId });
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: { message: 'Validation error', details: formatZodErrors(error) },
        });
      }

      res.status(500).json({
        success: false,
        error: { message: 'Failed to update review' },
      });
    }
  }

  /**
   * Delete a review
   */
  async deleteReview(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.user!.userId;

      // Get the review first to check ownership or admin access
      const review = await reviewService.getReviewById(id);
      if (!review) {
        return res.status(404).json({
          success: false,
          error: { message: 'Review not found' },
        });
      }

      // Check if user is the owner or an admin
      if (review.userId !== userId && req.user!.role !== 'admin' && req.user!.role !== 'super_admin') {
        return res.status(403).json({
          success: false,
          error: { message: 'You do not have permission to delete this review' },
        });
      }

      const deletedReview = await reviewService.deleteReview(id);
      if (!deletedReview) {
        return res.status(404).json({
          success: false,
          error: { message: 'Review not found' },
        });
      }

      res.json({
        success: true,
        message: 'Review deleted successfully',
      });
    } catch (error: any) {
      logger.error('Error deleting review', { error, reviewId: req.params.id, userId: req.user?.userId });
      
      res.status(500).json({
        success: false,
        error: { message: 'Failed to delete review' },
      });
    }
  }

  /**
   * Get all reviews (admin)
   */
  async getAllReviews(req: Request, res: Response) {
    try {
      const query = getReviewsQuerySchema.parse(req.query);
      const approved = req.query.approved === 'true' ? true : req.query.approved === 'false' ? false : undefined;

      const result = await reviewService.getAllReviews(
        query.page,
        query.limit,
        approved
      );

      res.json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      logger.error('Error getting all reviews', { error, userId: req.user?.userId });
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: { message: 'Validation error', details: formatZodErrors(error) },
        });
      }

      res.status(500).json({
        success: false,
        error: { message: 'Failed to get reviews' },
      });
    }
  }

  /**
   * Check user review status for a product
   */
  async checkUserReviewStatus(req: Request, res: Response) {
    try {
      const userId = req.user!.userId;
      const { productId } = req.params;

      const status = await reviewService.getUserReviewStatus(productId, userId);

      res.json({
        success: true,
        ...status,
      });
    } catch (error: any) {
      logger.error('Error checking user review status', { error, userId: req.user?.userId, productId: req.params.productId });
      
      res.status(500).json({
        success: false,
        error: { message: 'Failed to check review status' },
      });
    }
  }
}

export default new ReviewController();
