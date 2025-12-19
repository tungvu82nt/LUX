import { db } from './src/db/index.js';
import { users } from './src/db/schema.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createAdminUser() {
  try {
    console.log('👤 Creating admin user...');
    
    const email = 'admin@luxphone.com';
    const password = 'Admin123456';
    
    // Check if admin exists
    const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    
    if (existing) {
      // Update to admin role
      await db.update(users)
        .set({ role: 'admin' })
        .where(eq(users.email, email));
      
      console.log('✅ Updated existing user to admin role');
    } else {
      // Create new admin
      const hashedPassword = await bcrypt.hash(password, 10);
      
      await db.insert(users).values({
        email,
        password: hashedPassword,
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
        isActive: true,
      });
      
      console.log('✅ Created new admin user');
    }
    
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log(`Role: admin`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to create admin:', error);
    process.exit(1);
  }
}

createAdminUser();
