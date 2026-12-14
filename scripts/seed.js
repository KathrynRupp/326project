import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import * as usersRepository from "../repositories/usersRepository.js";

const MONGODB_URI =
  process.env.MONGODB_URI ||
  "mongodb://dev:devpassword@mongo:27017/devdb?authSource=admin";

// Local demo accounts only
const accounts = [
  {
    name: "Admin",
    email: "admin@example.com",
    password: "AdminPass123!",
    role: "admin",
  },
  {
    name: "Lender",
    email: "lender@example.com",
    password: "MemberPass123!",
    role: "member",
  },
  {
    name: "Borrower",
    email: "borrower@example.com",
    password: "MemberPass123!",
    role: "member",
  },
];

try {
  await mongoose.connect(MONGODB_URI);

  for (const { name, email, password, role } of accounts) {
    const existing = await usersRepository.findByEmail(email);
    if (!existing) {
      const passwordHash = await bcrypt.hash(password, 10);
      await usersRepository.create({ name, email, passwordHash });
    }
    await usersRepository.updateRoleByEmail(email, role);
    console.log(`Ready: ${email} (${role})`);
  }
} catch (err) {
  console.error("Seed failed:", err);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
