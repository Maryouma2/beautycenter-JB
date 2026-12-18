import { AuthRepository } from "@/repository/Auth.repository";
import bcrypt from "bcryptjs";
import { randomInt } from "node:crypto";
import { SignJWT } from "jose";


export class AuthService {
    static async requestOtp(phone: string) {
        // 1. does an owner with this phone exist?
        const owner = await AuthRepository.findOwnerByPhone(phone)
        if (!owner) throw new NotFoundError("Phone number not recognized");

        // 2. generate OTP + expiration (5 minutes)
        const otp = String(randomInt(100000, 1000000));
        const otpHash = await bcrypt.hash(otp, 10);
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        // 3. save hash + expiration on her row
        await AuthRepository.saveOtp(owner.id, otpHash, expiresAt);

        // 4. send the plain OTP by SMS (
        await sendSms(owner.phone, `Your code is ${otp}`);

    }

    static async verifyOtp(phone: string, otp: string) {
        const owner = await AuthRepository.findOwnerByPhone(phone)
        if (!owner || !owner.otp_code || !owner.otp_expires_at) throw new InvalidOtpError();

        if (owner.otp_expires_at < new Date()) throw new InvalidOtpError();

        const valid = await bcrypt.compare(otp, owner.otp_code)
        if (!valid) throw new InvalidOtpError();

        await AuthRepository.markVerified(owner.id);
        const secret = new TextEncoder().encode(process.env.JWT_SECRET);
        const token = await new SignJWT({ ownerId: owner.id })
            .setProtectedHeader({ alg: "HS256" })
            .setExpirationTime("7d")
            .sign(secret);

        return token;
    }
}

function sendSms(to: string, message: string) {
    console.log(`SMS to ${to}: ${message}`);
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