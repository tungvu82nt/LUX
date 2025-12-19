import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { carts, products, productImages } from '../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';
import socketService from '../services/socketService.js';

// Validation schemas
const addToCartSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(99),
});

const updateCartItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(0).max(99),
});

// Helper to get enriched cart with product details
const getEnrichedCartHelper = async (userId: string) => {
  // Get user's cart
  let cartResponse = await db.select().from(carts).where(eq(carts.userId, userId)).limit(1);

  if (!cartResponse || cartResponse.length === 0) {
    // Create empty cart if not exists
    const [newCart] = await db.insert(carts).values({
      userId,
      items: [],
      totalAmount: '0.00',
    }).returning();
    
    cartResponse = [newCart];
  }

  const cart = cartResponse[0];

  // Get product details for items
  const itemsWithProducts = await Promise.all(
    (cart.items || []).map(async (item) => {
      const [product] = await db
        .select({
          id: products.id,
          name: products.name,
          slug: products.slug,
          price: products.price,
          stock: products.stock,
          status: products.status,
        })
        .from(products)
        .where(eq(products.id, item.productId))
        .limit(1);

      if (!product) return null;

      // Get product images
      const images = await db
        .select({
          url: productImages.url,
          alt: productImages.alt,
        })
        .from(productImages)
        .where(eq(productImages.productId, item.productId))
        .orderBy(productImages.sortOrder);

      return {
        ...item,
        product: {
          ...product,
          images,
        },
        subtotal: parseFloat(product.price.toString()) * item.quantity,
      };
    })
  );

  const filteredItems = itemsWithProducts.filter((item): item is NonNullable<typeof item> => item !== null);
  const totalItemsCount = filteredItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = filteredItems.reduce((sum, item) => sum + item.subtotal, 0);

  // Update cart total in database if it changed
  if (totalAmount.toFixed(2) !== cart.totalAmount) {
    await db
      .update(carts)
      .set({ 
        totalAmount: totalAmount.toFixed(2),
        updatedAt: new Date(),
      })
      .where(eq(carts.userId, userId));
  }

  return {
    ...cart,
    items: filteredItems,
    totalAmount,
    itemsCount: totalItemsCount, // Return actual quantity sum
  };
};

/**
 * Get user's cart
 */
export const getCart = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const enrichedCart = await getEnrichedCartHelper(userId);

    return res.status(200).json({
      success: true,
      data: enrichedCart,
      message: 'Cart retrieved successfully',
    });
  } catch (error) {
    console.error('Get cart error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get cart',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

/**
 * Add item to cart
 */
export const addToCart = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const { productId, quantity } = addToCartSchema.parse(req.body);

    // Check product exists and is available
    const [product] = await db
      .select()
      .from(products)
      .where(and(
        eq(products.id, productId),
        eq(products.status, 'active')
      ))
      .limit(1);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or not available',
      });
    }

    // Check stock
    if (product.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} items available in stock`,
      });
    }

    // Get or create user's cart
    let [cart] = await db.select().from(carts).where(eq(carts.userId, userId)).limit(1);

    if (!cart) {
      // Create new cart
      [cart] = await db.insert(carts).values({
        userId,
        items: [],
        totalAmount: '0.00',
      }).returning();
    }

    // Check if item already exists in cart
    const existingItems = cart.items || [];
    const existingItemIndex = existingItems.findIndex(item => item.productId === productId);

    let updatedItems: typeof existingItems;
    
    if (existingItemIndex >= 0) {
      // Update quantity of existing item
      const newQuantity = existingItems[existingItemIndex].quantity + quantity;
      
      if (newQuantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Cannot add more than ${product.stock} items to cart`,
        });
      }
      
      updatedItems = [...existingItems];
      updatedItems[existingItemIndex] = {
        ...existingItems[existingItemIndex],
        quantity: newQuantity,
      };
    } else {
      // Add new item
      updatedItems = [
        ...existingItems,
        {
          productId,
          quantity,
          addedAt: new Date().toISOString(),
        },
      ];
    }

    // Update cart
    await db
      .update(carts)
      .set({
        items: updatedItems,
        updatedAt: new Date(),
      })
      .where(eq(carts.userId, userId));

    const enrichedCart = await getEnrichedCartHelper(userId);

    // Notify user about cart update for multi-device sync
    socketService.notifyCartUpdated(userId);

    return res.status(200).json({
      success: true,
      data: enrichedCart,
      message: 'Item added to cart successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Invalid input data',
        errors: error.issues,
      });
    }

    console.error('Add to cart error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to add item to cart',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

/**
 * Update cart item quantity
 */
export const updateCartItem = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const { productId, quantity } = updateCartItemSchema.parse(req.body);

    // Get user's cart
    const [cart] = await db.select().from(carts).where(eq(carts.userId, userId)).limit(1);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    // Update or remove item
    let updatedItems: typeof cart.items = [];
    
    if (quantity === 0) {
      // Remove item from cart
      updatedItems = cart.items?.filter(item => item.productId !== productId) || [];
    } else {
      // Check product exists and has enough stock
      const [product] = await db
        .select()
        .from(products)
        .where(eq(products.id, productId))
        .limit(1);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} items available in stock`,
        });
      }

      // Update quantity
      const existingItemIndex = cart.items?.findIndex(item => item.productId === productId) ?? -1;
      
      if (existingItemIndex >= 0) {
        updatedItems = [...(cart.items || [])];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity,
        };
      } else {
        return res.status(404).json({
          success: false,
          message: 'Item not found in cart',
        });
      }
    }

    // Update cart
    await db
      .update(carts)
      .set({
        items: updatedItems,
        updatedAt: new Date(),
      })
      .where(eq(carts.userId, userId));

    const enrichedCart = await getEnrichedCartHelper(userId);

    // Notify user about cart update for multi-device sync
    socketService.notifyCartUpdated(userId);

    return res.status(200).json({
      success: true,
      data: enrichedCart,
      message: 'Cart item updated successfully',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Invalid input data',
        errors: error.issues,
      });
    }

    console.error('Update cart item error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update cart item',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

/**
 * Remove item from cart
 */
export const removeFromCart = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { productId } = req.params;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // Get user's cart
    const [cart] = await db.select().from(carts).where(eq(carts.userId, userId)).limit(1);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    // Remove item from cart
    const updatedItems = cart.items?.filter(item => item.productId !== productId) || [];

    // Update cart
    await db
      .update(carts)
      .set({
        items: updatedItems,
        updatedAt: new Date(),
      })
      .where(eq(carts.userId, userId));

    const enrichedCart = await getEnrichedCartHelper(userId);

    // Notify user about cart update for multi-device sync
    socketService.notifyCartUpdated(userId);

    return res.status(200).json({
      success: true,
      data: enrichedCart,
      message: 'Item removed from cart successfully',
    });
  } catch (error) {
    console.error('Remove from cart error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to remove item from cart',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

/**
 * Clear cart
 */
export const clearCart = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // Update cart to empty
    await db
      .update(carts)
      .set({
        items: [],
        totalAmount: '0.00',
        updatedAt: new Date(),
      })
      .where(eq(carts.userId, userId));

    const enrichedCart = await getEnrichedCartHelper(userId);

    // Notify user about cart update for multi-device sync
    socketService.notifyCartUpdated(userId);

    return res.status(200).json({
      success: true,
      data: enrichedCart,
      message: 'Cart cleared successfully',
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to clear cart',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};