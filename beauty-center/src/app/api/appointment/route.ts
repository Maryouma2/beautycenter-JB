import { AppointmentRepository } from "@/repository/Appointment.repository";
import { clientRepository } from "@/repository/Cient.repository";
import { appointmentService } from "@/services/Appointment.service";
import { appointmentValidation, getAppointmentQueryValidation } from "@/types/Appointment.type";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    const body = await request.json()

    const parsedData = appointmentValidation.safeParse(body)
    if (!parsedData.success) {
        return NextResponse.json({ error: parsedData.error.issues.map(i => ({ path: i.path, message: i.message })) }, { status: 400 })
    }

    try {
        const client = await clientRepository.findOrCreate(
            parsedData.data.name,
            parsedData.data.phone_number,
        )
        const appointment = await appointmentService.createAppointment({
            ...parsedData.data,
            client_id: client.id,
        })
        return NextResponse.json(appointment, { status: 201 });
    }
    catch (e: any) {
        if (e instanceof Error && e.name === "ConflictError") {
            return NextResponse.json({ message: e.message }, { status: 409 });
        }
        console.error(e);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}

export async function GET(request: NextRequest) {

    const { searchParams } = new URL(request.url);

    const parsedQuery = getAppointmentQueryValidation.safeParse({
        room_id: searchParams.get("room_id") ?? undefined,
        date: searchParams.get("date") ?? undefined
    })

    if (!parsedQuery.success) {
        return NextResponse.json(
            { error: parsedQuery.error.issues.map(i => ({ path: i.path, message: i.message })) },
            { status: 400 }
        );
    }

    try {
        const appointments = await appointmentService.getAllAppointments(
            parsedQuery.data.room_id,
            parsedQuery.data.date
        )
        return NextResponse.json(appointments, { status: 200 });
    }
    catch (e: any) {
        console.error(e)
        return NextResponse.json({ message: "Internal server error" }, { status: 401 })
    }

}

