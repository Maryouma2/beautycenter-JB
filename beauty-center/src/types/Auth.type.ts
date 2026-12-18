import * as z from "zod";

export const loginSchema = z.object({
  phone: z
    .string()
    .regex(/^(\+961 ?)?\d{7,8}$/, "Enter a valid Lebanese number"),
});

export const normalizePhone = (p: string) => {
  const digits = p.replace(/\s/g, "").replace(/^\+961/, "");
  return `+961${digits}`;
};

export const verifySchema = z.object({
  phone: z.string().regex(/^(\+961 ?)?\d{7,8}$/, "Enter a valid Lebanese number"),
  otp_code: z.string().regex(/^\d{6}$/, "OTP must be 6 digits"),
});

export type LoginInput = z.infer<typeof loginSchema>;