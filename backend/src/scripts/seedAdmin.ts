import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { hashPassword } from "../services/authService.js";
import { eq } from "drizzle-orm";

async function seedAdmin() {
  const email = "admin@luxphone.vn";
  const password = "Admin123!";

  console.log(`Seeding admin user: ${email}...`);

  try {
    // Check if admin already exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (existingUser) {
      console.log("Admin user already exists.");
      // Update password just in case
      const hashedPassword = await hashPassword(password);
      await db
        .update(users)
        .set({ 
          password: hashedPassword,
          role: 'admin',
          firstName: 'Admin',
          lastName: 'LUXPHONE'
        })
        .where(eq(users.email, email));
      console.log("Admin user updated.");
    } else {
      // Create new admin
      const hashedPassword = await hashPassword(password);
      await db.insert(users).values({
        email,
        password: hashedPassword,
        firstName: "Admin",
        lastName: "LUXPHONE",
        role: "admin",
        isActive: true,
      });
      console.log("Admin user created.");
    }
    
    console.log("");
    console.log("=================================");
    console.log("Admin Login Credentials:");
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log("=================================");
    
  } catch (error) {
    console.error("Error seeding admin:", error);
  } finally {
    process.exit(0);
  }
}

seedAdmin();
