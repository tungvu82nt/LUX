import { Request, Response, NextFunction } from 'express';
import {
  addToWishlist,
  removeFromWishlist,
  getUserWishlist,
  isInWishlist,
  clearWishlist,
} from '../services/wishlistService.js';
import socketService from '../services/socketService.js';

/**
 * GET /api/v1/wishlist
 * Get user's wishlist items
 */
export async function getWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId as string;
    
    const wishlist = await getUserWishlist(userId);

    res.status(200).json({
      success: true,
      message: 'Wishlist retrieved successfully',
      data: wishlist,
      count: wishlist.length,
    });
  } catch (error: any) {
    next(error);
  }
}

/**
 * POST /api/v1/wishlist
 * Add product to wishlist
 */
export async function addWishlistItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId as string;
    const { productId } = req.body;

    if (!productId) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Product ID is required',
        },
      });
      return;
    }

    const result = await addToWishlist(userId, productId);

    // Notify user about wishlist update for multi-device sync
    socketService.notifyWishlistUpdated(userId);

    res.status(201).json({
      success: true,
      message: 'Product added to wishlist successfully',
      data: result,
    });
  } catch (error: any) {
    if (error.message === 'PRODUCT_NOT_FOUND') {
      res.status(404).json({
        success: false,
        error: {
          code: 'PRODUCT_NOT_FOUND',
          message: 'Product not found',
        },
      });
      return;
    }

    next(error);
  }
}

/**
 * DELETE /api/v1/wishlist/:productId
 * Remove product from wishlist
 */
export async function removeWishlistItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId as string;
    const { productId } = req.params;

    if (!productId) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Product ID is required',
        },
      });
      return;
    }

    const result = await removeFromWishlist(userId, productId);

    // Notify user about wishlist update for multi-device sync
    socketService.notifyWishlistUpdated(userId);

    res.status(200).json({
      success: true,
      message: 'Product removed from wishlist successfully',
      data: result,
    });
  } catch (error: any) {
    if (error.message === 'ITEM_NOT_FOUND') {
      res.status(404).json({
        success: false,
        error: {
          code: 'ITEM_NOT_FOUND',
          message: 'Wishlist item not found',
        },
      });
      return;
    }

    next(error);
  }
}

/**
 * GET /api/v1/wishlist/check/:productId
 * Check if product is in wishlist
 */
export async function checkWishlistItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId as string;
    const { productId } = req.params;

    if (!productId) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Product ID is required',
        },
      });
      return;
    }

    const isInList = await isInWishlist(userId, productId);

    res.status(200).json({
      success: true,
      message: 'Wishlist check completed',
      data: {
        isInWishlist: isInList,
        productId,
      },
    });
  } catch (error: any) {
    next(error);
  }
}

/**
 * DELETE /api/v1/wishlist
 * Clear entire wishlist
 */
export async function clearUserWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId as string;

    const result = await clearWishlist(userId);

    // Notify user about wishlist update for multi-device sync
    socketService.notifyWishlistUpdated(userId);

    res.status(200).json({
      success: true,
      message: 'Wishlist cleared successfully',
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
}
