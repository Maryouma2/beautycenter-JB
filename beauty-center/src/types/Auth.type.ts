import * as z from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export const verifySchema = z.object({
  email: z.string().email("Enter a valid email address"),
  otp_code: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
});

export type LoginInput = z.infer<typeof loginSchema>;