import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { orders, products, users, categories } from '../db/schema.js';
import { eq, sql } from 'drizzle-orm';

export const statsController = {
  /**
   * Get dashboard statistics
   */
  async getDashboardStats(req: Request, res: Response) {
    try {
      // Parallelize queries for performance
      const [
        productsCount,
        activeProductsCount,
        totalStockResult,
        usersCount,
        ordersCount,
        deliveredOrdersRevenue,
        categoriesCount
      ] = await Promise.all([
        // Total products
        db.select({ count: sql<number>`count(*)` }).from(products),
        
        // Active products
        db.select({ count: sql<number>`count(*)` }).from(products).where(eq(products.status, 'active')),
        
        // Total stock
        db.select({ sum: sql<number>`sum(${products.stock})` }).from(products),
        
        // Total customers
        db.select({ count: sql<number>`count(*)` }).from(users).where(eq(users.role, 'customer')),
        
        // Total orders
        db.select({ count: sql<number>`count(*)` }).from(orders),
        
        // Revenue (only from delivered/completed orders to be safe, or confirmed)
        // For now, let's take 'delivered' or 'paid' if we had a payment status. 
        // Let's use status='delivered' for realized revenue.
        db.select({ sum: sql<string>`sum(${orders.total})` }).from(orders).where(eq(orders.status, 'delivered')),
        
        // Total categories
        db.select({ count: sql<number>`count(*)` }).from(categories),
      ]);

      const stats = {
        totalProducts: Number(productsCount[0].count),
        activeProducts: Number(activeProductsCount[0].count),
        totalStock: Number(totalStockResult[0].sum) || 0,
        totalCustomers: Number(usersCount[0].count),
        totalOrders: Number(ordersCount[0].count),
        totalRevenue: Number(deliveredOrdersRevenue[0].sum) || 0,
        totalCategories: Number(categoriesCount[0].count),
      };

      return res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      console.error('Stats error:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch dashboard stats',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  },
};
