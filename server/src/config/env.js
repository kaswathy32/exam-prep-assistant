import "dotenv/config";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET is missing or too short. Add it to server/.env");
}

export const JWT_SECRET = process.env.JWT_SECRET;