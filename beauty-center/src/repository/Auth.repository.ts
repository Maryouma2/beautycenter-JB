import { prisma } from "@/lib/db";

export class AuthRepository {
    static async findOwnerByEmail(email: string) {
        return prisma.owner.findUnique({ where: { email } });
    }

    static saveOtp(id: number, otpHash: string, expiresAt: Date) {
        return prisma.owner.update({
            where: { id },
            data: {
                otp_code_hash: otpHash,
                otp_expires_at: expiresAt,
                otp_purpose: "email_verification",
                otp_attempts: 0,
                email_verified_at: null,
            },
        });
    }

    static markVerified(id: number) {
        return prisma.owner.update({
            where: { id },
            data: {
                email_verified_at: new Date(),
                otp_code_hash: null,
                otp_expires_at: null,
                otp_purpose: null,
            },
        });
    }
}