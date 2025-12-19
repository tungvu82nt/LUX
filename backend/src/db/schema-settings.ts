import { pgTable, uuid, jsonb, timestamp, varchar } from 'drizzle-orm/pg-core';

/**
 * Settings Table - Lưu trữ cấu hình hệ thống
 * Sử dụng JSONB để flexible storage
 */
export const settings = pgTable('settings', {
  id: uuid('id').primaryKey().defaultRandom(),
  
  // Loại setting: 'general', 'payment', 'shipping', 'email', etc.
  category: varchar('category', { length: 50 }).notNull().unique(),
  
  // Nội dung settings dạng JSON
  data: jsonb('data').notNull().default({}),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type Setting = typeof settings.$inferSelect;
export type NewSetting = typeof settings.$inferInsert;
