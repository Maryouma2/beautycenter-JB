import { loginSchema } from "@/types/Auth.type";
import { AuthService } from "@/services/Auth.service";
import { normalizePhone } from "@/types/Auth.type";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";


export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => ({ path: i.path, message: i.message })) },
        { status: 400 }
      );
    }

    const { phone } = parsed.data;

    await AuthService.requestOtp(normalizePhone(phone));

    return NextResponse.json({ message: "OTP sent" }, { status: 200 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ errors: err.issues }, { status: 400 });
    }
    if (err instanceof Error && err.name === "NotFoundError") {
      return NextResponse.json({ message: err.message }, { status: 404 });
    }

    console.error(err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}