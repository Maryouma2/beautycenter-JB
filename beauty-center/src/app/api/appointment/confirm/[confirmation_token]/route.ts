import { appointmentService } from "@/services/Appointment.service";
import { getAppointmentConfirmValidation } from "@/types/Appointment.type";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
    request: NextRequest, { params }: { params: Promise<{ confirmation_token: string }> }) {
    const parsed = getAppointmentConfirmValidation.safeParse(await params)
    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues.map(i => ({ path: i.path, message: i.message })) }, { status: 400 }
        )
    }

    try {

        const appointment = await appointmentService.getConfirmAppointment(parsed.data.confirmation_token)
        return NextResponse.json(appointment, { status: 200 })

    }

    catch (e: any) {
        if (e instanceof Error && e.name === "NotFoundError") {
            return NextResponse.json({ message: e.message }, { status: 404 });
        }
        if (e instanceof Error && e.name === "GoneError") {
            return NextResponse.json({ message: e.message }, { status: 410 });
        }
        console.error(e);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}