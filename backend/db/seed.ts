import { db } from "./db.ts";
import { UsersTable } from "../models/users.models.ts";
import { eq } from "drizzle-orm";
import * as bcrypt from "bcrypt";
import dotenv from "dotenv";
dotenv.config();

export async function seedDefaultAdmin() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || "admin@mail.com";
    const [existing] = await db
      .select({ id: UsersTable.id })
      .from(UsersTable)
      .where(eq(UsersTable.email, adminEmail));

    if (!existing) {
      const hashedPassword = await bcrypt.hash("Admin123!@#", 10);
      await db.insert(UsersTable).values({
        name: "System Administrator Account",
        email: adminEmail,
        password: hashedPassword,
        address: "Main Admin Headquarters, Suite 100",
        role: "adminUser",
      });
      console.log(`Default Admin created: ${adminEmail} / Admin123!@#`);
    } else {
      console.log(`Admin user ${adminEmail} already exists.`);
    }
  } catch (err) {
    console.error("Seeding admin user failed:", err);
  }
}

seedDefaultAdmin().then(() => process.exit(0));
