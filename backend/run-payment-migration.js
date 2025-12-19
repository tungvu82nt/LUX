import { db } from './src/db/index.js';
import { sql } from 'drizzle-orm';
import fs from 'fs';

async function runMigration() {
  try {
    console.log('💳 Running Payment Methods migration...');
    
    const migrationSQL = fs.readFileSync('./drizzle/0007_add_payment_methods.sql', 'utf-8');
    
    // Execute SQL
    await db.execute(sql.raw(migrationSQL));
    
    console.log('✅ Payment methods migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
