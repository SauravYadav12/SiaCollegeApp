import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDb } from "../src/lib/db";
import { AdminModel } from "../src/lib/models";

async function setAdmin() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env.local");
  if (password.length < 8) throw new Error("ADMIN_PASSWORD must be at least 8 characters");
  await connectDb();
  await AdminModel.updateOne(
    { email },
    { $set: { email, passwordHash: await bcrypt.hash(password, 10) }, $setOnInsert: { name: "SIA Admin" } },
    { upsert: true },
  );
  console.log(`Admin password updated for ${email}`);
}

setAdmin()
  .catch((error) => {
    console.error(error.message ?? error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
