import bcrypt from "bcryptjs";
import { startSession } from "@/lib/auth";
import { HttpError, parseBody, publicRoute } from "@/lib/http";
import { AdminModel } from "@/lib/models";
import { loginSchema } from "@/lib/validation";

export const POST = publicRoute(async (request) => {
  const { email, password } = await parseBody(request, loginSchema);
  const admin = await AdminModel.findOne({ email: email.toLowerCase() }).lean();
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) throw new HttpError(401, "Invalid email or password");
  const session = { id: String(admin._id), email: admin.email, name: admin.name ?? "Admin" };
  await startSession(session);
  return Response.json(session);
});
