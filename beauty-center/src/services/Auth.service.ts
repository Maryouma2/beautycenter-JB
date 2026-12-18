import { AuthRepository } from "@/repository/Auth.repository";
import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import { SignJWT } from "jose";
import { sendOtpEmail } from "@/lib/email";

export class AuthService {
    static async requestOtp(email: string) {
        const owner = await AuthRepository.findOwnerByEmail(email);
        if (!owner) throw new NotFoundError("Email address not recognized");

        const otp = String(randomInt(100000, 1000000));
        const otpHash = await bcrypt.hash(otp, 10);
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        await AuthRepository.saveOtp(owner.id, otpHash, expiresAt);
       await sendOtpEmail(owner.email, otp);
    }

    static async verifyOtp(email: string, otp: string) {
        const owner = await AuthRepository.findOwnerByEmail(email);
        if (!owner || !owner.otp_code_hash || !owner.otp_expires_at) throw new InvalidOtpError();

        if (owner.otp_expires_at < new Date()) throw new InvalidOtpError();

        const valid = await bcrypt.compare(otp, owner.otp_code_hash);
        if (!valid) throw new InvalidOtpError();

        await AuthRepository.markVerified(owner.id);

         const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not configured");
    }


        const secret = new TextEncoder().encode(jwtSecret);
        const token = await new SignJWT({ ownerId: owner.id })
            .setProtectedHeader({ alg: "HS256" })
            .setExpirationTime("7d")
            .sign(secret);

        return token;
    }
}

function sendEmail(to: string, message: string) {
  console.log(`Email to ${to}: ${message}`);
}
export class NotFoundError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "NotFoundError";
    }

}

export class InvalidOtpError extends Error {
    constructor(message = "Invalid or expired OTP") {
        super(message);
        this.name = "InvalidOtpError";
    }
}