import { appointmentService } from "@/services/Appointment.service";
import { getAppointmentLookup } from "@/types/Appointment.type";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);

    const parsed = getAppointmentLookup.safeParse({
        phone_number: searchParams.get("phone_number") ?? undefined,
    });

    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues.map(i => ({ path: i.path, message: i.message })) },
            { status: 400 }
        );
    }

    try {
        const appointments = await appointmentService.getlookupAppointment(
            parsed.data.phone_number
        );
        return NextResponse.json(appointments, { status: 200 });
    } catch (e) {
        if (e instanceof Error && e.name === "NotFoundError") {
            return NextResponse.json({ message: e.message }, { status: 404 });
        }
        console.error(e);
    }
}