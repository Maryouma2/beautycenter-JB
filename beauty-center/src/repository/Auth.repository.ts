import { prisma } from "@/lib/db";

export class AuthRepository{
    static async findOwnerByPhone(phone_number: string) {
        return prisma.owner.findFirst({ where: { phone: phone_number } });
    }

    static saveOtp(id: number, otpHash: string, expiresAt: Date) {
    return prisma.owner.update({
      where: { id },
      data: { otp_code: otpHash, otp_expires_at: expiresAt, otp_verified_at: null },
    });
  }

  static markVerified(id: number) {
  return prisma.owner.update({
    where: { id },
    data: { otp_verified_at: new Date(), otp_code: null, otp_expires_at: null },
  });
}

}