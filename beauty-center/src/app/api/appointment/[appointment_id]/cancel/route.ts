
import { appointmentService } from "@/services/Appointment.service";
import { cancelAppointmentSchema } from "@/types/Appointment.type";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ appointment_id: string }> }) {
  try {
    const { appointment_id } = await params;
    const body = await request.json();


    const parsed = cancelAppointmentSchema.parse({
      appointment_id,
      confirmation_token: body.confirmation_token,
    });


    await appointmentService.cancelAppointment(
      parsed.appointment_id,
      parsed.confirmation_token
    );

    return new NextResponse(null, { status: 204 });
  } catch (error: any) {
    if (error instanceof Error && error.name === "NotFoundError") {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }
    if (error instanceof Error && error.name === "BadRequestError") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });

  }
}