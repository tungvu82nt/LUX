import { db } from './src/db/index.js';
import { sql } from 'drizzle-orm';
import fs from 'fs';

async function runMigration() {
  try {
    console.log('📦 Running Cart table migration...');
    
    const migrationSQL = fs.readFileSync('./drizzle/0005_create_carts.sql', 'utf-8');
    
    // Execute SQL
    await db.execute(sql.raw(migrationSQL));
    
    console.log('✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
