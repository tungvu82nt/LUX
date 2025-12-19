import { db } from '../db/index.js';
import { sql } from 'drizzle-orm';

async function main() {
  try {
    console.log('Creating system_settings table...');
    
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS system_settings (
        key VARCHAR(255) PRIMARY KEY NOT NULL,
        value JSONB NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);
    
    console.log('✅ system_settings table created successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating table:', error);
    process.exit(1);
  }
}

main();
