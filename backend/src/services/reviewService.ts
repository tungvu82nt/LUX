import { db } from '../db/index.js';
import { productReviews, users, products } from '../db/schema.js';
import { eq, and, desc, sql } from 'drizzle-orm';
import logger from '../utils/logger.js';


interface CreateReviewData {
  productId: string;
  userId: string;
  rating: number;
  review: string;
  isApproved?: boolean;
}

interface UpdateReviewData {
  rating?: number;
  review?: string;
  isApproved?: boolean;
}

class ReviewService {
  /**
   * Create a new product review
   */
  async createReview(data: CreateReviewData) {
    try {
      const [review] = await db
        .insert(productReviews)
        .values({
          productId: data.productId,
          userId: data.userId,
          rating: data.rating,
          review: data.review,
          isApproved: data.isApproved,
        })
        .returning();

      logger.info('Review created successfully', { reviewId: review.id });
      return review;
    } catch (error) {
      logger.error('Error creating review', { error, data });
      throw error;
    }
  }

  /**
   * Get reviews for a specific product
   */
  async getProductReviews(productId: string, page: number = 1, limit: number = 10) {
    try {
      const offset = (page - 1) * limit;

      // Get reviews with user information
      const reviews = await db
        .select({
          id: productReviews.id,
          productId: productReviews.productId,
          userId: productReviews.userId,
          userName: sql<string>`COALESCE(${users.firstName}, '') || ' ' || COALESCE(${users.lastName}, '')`,
          rating: productReviews.rating,
          review: productReviews.review,
          isApproved: productReviews.isApproved,
          createdAt: productReviews.createdAt,
          updatedAt: productReviews.updatedAt,
        })
        .from(productReviews)
        .innerJoin(users, eq(productReviews.userId, users.id))
        .where(
          and(
            eq(productReviews.productId, productId),
            eq(productReviews.isApproved, true)
          )
        )
        .orderBy(desc(productReviews.createdAt))
        .limit(limit)
        .offset(offset);

      // Get total count
      const [{ count }] = await db
        .select({
          count: sql<number>`count(*)`,
        })
        .from(productReviews)
        .where(
          and(
            eq(productReviews.productId, productId),
            eq(productReviews.isApproved, true)
          )
        );

      // Get average rating
      const [{ averageRating }] = await db
        .select({
          averageRating: sql<number>`COALESCE(AVG(${productReviews.rating}), 0)`,
        })
        .from(productReviews)
        .where(
          and(
            eq(productReviews.productId, productId),
            eq(productReviews.isApproved, true)
          )
        );

      // Get rating distribution
      const ratingDistribution = await db
        .select({
          rating: productReviews.rating,
          count: sql<number>`count(*)`,
        })
        .from(productReviews)
        .where(
          and(
            eq(productReviews.productId, productId),
            eq(productReviews.isApproved, true)
          )
        )
        .groupBy(productReviews.rating)
        .orderBy(productReviews.rating);

      return {
        reviews,
        pagination: {
          page,
          limit,
          total: Number(count),
          totalPages: Math.ceil(Number(count) / limit),
        },
        productStats: {
          averageRating: Number(averageRating),
          totalReviews: Number(count),
          ratingDistribution: Object.fromEntries(
            Array.from({ length: 5 }, (_, i) => i + 1).map(rating => {
              const distribution = ratingDistribution.find((d: { rating: number; count: number }) => d.rating === rating);
              return [rating, distribution ? Number(distribution.count) : 0];
            })
          ),
        },
      };
    } catch (error) {
      logger.error('Error getting product reviews', { error, productId });
      throw error;
    }
  }

  /**
   * Get a single review by ID
   */
  async getReviewById(reviewId: string) {
    try {
      const [review] = await db
        .select({
          id: productReviews.id,
          rating: productReviews.rating,
          review: productReviews.review,
          isApproved: productReviews.isApproved,
          createdAt: productReviews.createdAt,
          updatedAt: productReviews.updatedAt,
          productId: productReviews.productId,
          userId: productReviews.userId,
          user: {
            id: users.id,
            firstName: users.firstName,
            lastName: users.lastName,
            avatar: users.avatar,
          },
        })
        .from(productReviews)
        .innerJoin(users, eq(productReviews.userId, users.id))
        .where(eq(productReviews.id, reviewId))
        .limit(1);

      if (!review) {
        return null;
      }

      return review;
    } catch (error) {
      logger.error('Error getting review by ID', { error, reviewId });
      throw error;
    }
  }

  /**
   * Update a review
   */
  async updateReview(reviewId: string, data: UpdateReviewData) {
    try {
      const updateData: Partial<typeof productReviews.$inferInsert> = {
        updatedAt: new Date(),
      };

      if (data.rating !== undefined) {
        updateData.rating = data.rating;
      }

      if (data.review !== undefined) {
        updateData.review = data.review;
      }

      if (data.isApproved !== undefined) {
        updateData.isApproved = data.isApproved;
      }

      const [updatedReview] = await db
        .update(productReviews)
        .set(updateData)
        .where(eq(productReviews.id, reviewId))
        .returning();

      if (!updatedReview) {
        return null;
      }

      logger.info('Review updated successfully', { reviewId: updatedReview.id });
      return updatedReview;
    } catch (error) {
      logger.error('Error updating review', { error, reviewId, data });
      throw error;
    }
  }

  /**
   * Delete a review
   */
  async deleteReview(reviewId: string) {
    try {
      const [deletedReview] = await db
        .delete(productReviews)
        .where(eq(productReviews.id, reviewId))
        .returning();

      if (!deletedReview) {
        return null;
      }

      logger.info('Review deleted successfully', { reviewId: deletedReview.id });
      return deletedReview;
    } catch (error) {
      logger.error('Error deleting review', { error, reviewId });
      throw error;
    }
  }

  /**
   * Get all reviews (for admin)
   */
  async getAllReviews(page: number = 1, limit: number = 10, approved?: boolean) {
    try {
      const offset = (page - 1) * limit;

      const conditions = [];
      if (approved !== undefined) {
        conditions.push(eq(productReviews.isApproved, approved));
      }

      const reviews = await db
        .select({
          id: productReviews.id,
          rating: productReviews.rating,
          review: productReviews.review,
          isApproved: productReviews.isApproved,
          createdAt: productReviews.createdAt,
          updatedAt: productReviews.updatedAt,
          productId: productReviews.productId,
          productName: products.name,
          userId: productReviews.userId,
          userName: sql<string>`${users.firstName} || ' ' || ${users.lastName}`,
        })
        .from(productReviews)
        .innerJoin(users, eq(productReviews.userId, users.id))
        .innerJoin(products, eq(productReviews.productId, products.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(productReviews.createdAt))
        .limit(limit)
        .offset(offset);

      // Get total count
      const [{ count }] = await db
        .select({
          count: sql<number>`count(*)`,
        })
        .from(productReviews)
        .innerJoin(users, eq(productReviews.userId, users.id))
        .innerJoin(products, eq(productReviews.productId, products.id))
        .where(conditions.length > 0 ? and(...conditions) : undefined);

      return {
        reviews,
        pagination: {
          page,
          limit,
          total: Number(count),
          totalPages: Math.ceil(Number(count) / limit),
        },
      };
    } catch (error) {
      logger.error('Error getting all reviews', { error, approved });
      throw error;
    }
  }

  /**
   * Check if a user has reviewed a product
   */
  async userHasReviewed(productId: string, userId: string) {
    try {
      const [review] = await db
        .select()
        .from(productReviews)
        .where(and(eq(productReviews.productId, productId), eq(productReviews.userId, userId)))
        .limit(1);

      return !!review;
    } catch (error) {
      logger.error('Error checking user review', { error, productId, userId });
      throw error;
    }
  }

  /**
   * Get user review status for a product
   */
  async getUserReviewStatus(productId: string, userId: string) {
    try {
      const [review] = await db
        .select({
          id: productReviews.id,
          rating: productReviews.rating,
          review: productReviews.review,
          isApproved: productReviews.isApproved,
          createdAt: productReviews.createdAt,
          updatedAt: productReviews.updatedAt,
          productId: productReviews.productId,
          userId: productReviews.userId,
          userName: sql<string>`${users.firstName} || ' ' || ${users.lastName}`,
        })
        .from(productReviews)
        .innerJoin(users, eq(productReviews.userId, users.id))
        .where(and(eq(productReviews.productId, productId), eq(productReviews.userId, userId)))
        .limit(1);

      if (!review) {
        return {
          hasReviewed: false,
          review: null,
        };
      }

      return {
        hasReviewed: true,
        review,
      };
    } catch (error) {
      logger.error('Error getting user review status', { error, productId, userId });
      throw error;
    }
  }
}

export default new ReviewService();
