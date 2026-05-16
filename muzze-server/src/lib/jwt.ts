import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET is missing");

export const generateToken = (payload: { sub: string }): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "24h",
  });
};