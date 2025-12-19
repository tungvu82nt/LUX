import { pgTable, text, timestamp, uuid, jsonb, decimal } from 'drizzle-orm/pg-core';

/**
 * Carts table - Lưu trữ giỏ hàng của người dùng
 */
export const carts = pgTable('carts', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  
  // Items trong giỏ hàng (stored as JSON array)
  items: jsonb('items').$type<{
    productId: string;
    quantity: number;
    addedAt: string;
  }[]>().notNull().default([]),
  
  // Tổng giá trị giỏ hàng (calculated field, supports up to 9 trillion VND)
  totalAmount: decimal('total_amount', { precision: 15, scale: 2 }).default('0.00'),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Import users để reference
import { users } from './schema.js';

export type Cart = typeof carts.$inferSelect;
export type NewCart = typeof carts.$inferInsert;