
import { loadEnvConfig } from "@next/env";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

async function createAdmin() {
  // Load .env.local before importing the database module.
  loadEnvConfig(process.cwd());

  try {
    const { default: dbConnect } = await import("../lib/mongodb");
    const { default: Admin } = await import("../models/Admin");

    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_INITIAL_PASSWORD;

    if (!email || !password) {
      throw new Error(
        "ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD must be configured."
      );
    }

    if (password.length < 16) {
      throw new Error(
        "Use an initial admin password of at least 16 characters."
      );
    }

    await dbConnect();

    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      console.log("Admin account already exists. No changes made.");
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await Admin.create({
      email,
      passwordHash,
      role: "admin",
    });

    console.log(`Admin account created for ${email}`);
  } catch (error) {
    console.error("Admin initialization failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
