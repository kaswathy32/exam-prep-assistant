import bcrypt from "bcryptjs";
import User from "../models/User.js";

export async function findUserByEmail(email) {
  return await User.findOne({ email });
}

export function verifyPassword(user, password) {
  return bcrypt.compare(password, user.passwordHash);
}