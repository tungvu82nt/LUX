import { db } from '../db/index.js';
import { wishlists, products } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';

/**
 * Add a product to user's wishlist
 */
export async function addToWishlist(userId: string, productId: string) {
  try {
    // Check if product exists
    const product = await db.query.products.findFirst({
      where: eq(products.id, productId),
    });

    if (!product) {
      throw new Error('PRODUCT_NOT_FOUND');
    }

    // Add to wishlist (if not already exists)
    const result = await db
      .insert(wishlists)
      .values({
        userId,
        productId,
      })
      .onConflictDoNothing()
      .returning();

    return result[0];
  } catch (error: any) {
    throw error;
  }
}

/**
 * Remove a product from user's wishlist
 */
export async function removeFromWishlist(userId: string, productId: string) {
  try {
    const result = await db
      .delete(wishlists)
      .where(and(
        eq(wishlists.userId, userId),
        eq(wishlists.productId, productId)
      ))
      .returning();

    if (result.length === 0) {
      throw new Error('ITEM_NOT_FOUND');
    }

    return result[0];
  } catch (error: any) {
    throw error;
  }
}

/**
 * Get all products in user's wishlist
 */
export async function getUserWishlist(userId: string) {
  try {
    const wishlistItems = await db.query.wishlists.findMany({
      where: eq(wishlists.userId, userId),
      with: {
        product: {
          with: {
            images: true,
          },
        },
      },
      orderBy: (wishlists, { desc }) => [desc(wishlists.createdAt)],
    });

    return wishlistItems;
  } catch (error: any) {
    throw error;
  }
}

/**
 * Check if a product is in user's wishlist
 */
export async function isInWishlist(userId: string, productId: string) {
  try {
    const item = await db.query.wishlists.findFirst({
      where: and(
        eq(wishlists.userId, userId),
        eq(wishlists.productId, productId)
      ),
    });

    return !!item;
  } catch (error: any) {
    throw error;
  }
}

/**
 * Clear user's wishlist
 */
export async function clearWishlist(userId: string) {
  try {
    const result = await db
      .delete(wishlists)
      .where(eq(wishlists.userId, userId))
      .returning();

    return result;
  } catch (error: any) {
    throw error;
  }
}
