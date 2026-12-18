import { verifySchema } from "@/types/Auth.type";
import { AuthService } from "@/services/Auth.service";
import { normalizePhone } from "@/types/Auth.type";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => ({ path: i.path, message: i.message })) },
        { status: 400 }
      );
    }

    const { phone, otp_code } = parsed.data;
    const token = await AuthService.verifyOtp(normalizePhone(phone), otp_code);

    return NextResponse.json({ token }, { status: 200 });
  } catch (err) {
    if (err instanceof Error && err.name === "InvalidOtpError") {
      return NextResponse.json({ message: err.message }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}