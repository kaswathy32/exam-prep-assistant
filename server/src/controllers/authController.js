import jwt from "jsonwebtoken";
import { loginInputSchema } from "../ai/guardrails/schemas.js";
import { findUserByEmail, verifyPassword } from "../services/userService.js";
import { JWT_SECRET } from "../config/env.js";

export async function login(req, res, next) {
  try {
    const input = loginInputSchema.safeParse(req.body);

    if (!input.success) {
      return res.status(400).json({
        error: "Invalid input",
        details: input.error.issues.map((issue) => issue.message),
      });
    }

    const user = await findUserByEmail(input.data.email);
    const passwordOk = user && (await verifyPassword(user, input.data.password));

    if (!passwordOk) {
      return res.status(401).json({ error: "Wrong email or password" });
    }

    const token = jwt.sign(
      { sub: String(user.id), role: user.role, studentId: user.studentId },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.json({ token, user: { name: user.name, role: user.role } });
  } catch (error) {
    next(error);
  }
}