import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import config from '../config/index.js';
import * as schema from './schema.js';

// Create postgres connection
const connectionString = config.databaseUrl;

// For queries - full power, but one connection at a time
const queryClient = postgres(connectionString, {
  ssl: 'require',
  max: 10, // Maximum connections in pool
  idle_timeout: 20, // Close idle connections after 20s
  connect_timeout: 10, // Connection timeout
});

// Create drizzle instance with schema
export const db = drizzle(queryClient, { schema });

// Export for migrations
export { queryClient };

// Test database connection
export const testConnection = async () => {
  try {
    const result = await queryClient`SELECT NOW() as current_time`;
    console.log('✅ Database connected successfully at:', result[0].current_time);
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
};
