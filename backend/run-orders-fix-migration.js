import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL not found in environment variables');
  }

  const client = postgres(connectionString, { max: 1 });
  const db = drizzle(client);

  try {
    console.log('🔧 Running orders numeric overflow fix migration...');
    
    const migrationSQL = fs.readFileSync(
      path.join(__dirname, 'drizzle', '0009_fix_orders_numeric_overflow.sql'),
      'utf8'
    );

    await client.unsafe(migrationSQL);
    
    console.log('✅ Orders numeric overflow fix migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await client.end();
  }
}

runMigration();
