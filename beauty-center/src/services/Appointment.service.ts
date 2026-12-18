import { AppointmentRepository } from "@/repository/Appointment.repository";
import { AppointmentResult, appointmentValidate } from "@/types/Appointment.type";

export class appointmentService {
    static async createAppointment(data: appointmentValidate & { client_id: string }): Promise<AppointmentResult> {
        // Appointment creation logic goes here.
        const appointment = await AppointmentRepository.createAppointment(data)
        return appointment
    }

    static async getAllAppointments(room_id?: number, date?: string): Promise<AppointmentResult[]> {
        const appointments = await AppointmentRepository.getAppointment(room_id, date)
        return appointments;
    }

    static async getConfirmAppointment(confirmation_token: string): Promise<AppointmentResult> {
        const appointment = await AppointmentRepository.getConfirmationAppointment(confirmation_token);

        if (!appointment) {
            const err = new Error("Confirmation link or appointment not found");
            err.name = "NotFoundError"
            throw err
        }

        const today = new Date().toISOString().slice(0, 10);
        if (appointment.status !== "confirmed" || appointment.date < today) {
            const err = new Error("Confirmation link has expired or has already been used");
            err.name = "GoneError";
            throw err;
        }
        return appointment
    }

    static async getlookupAppointment(phone_number: string): Promise<AppointmentResult[]> {
        const appointments = await AppointmentRepository.getLookupAppointment(phone_number);

        if (appointments.length === 0) {
            const err = new Error("No appointments found for this phone number");
            err.name = "NotFoundError";
        }

        return appointments
    }

    static async cancelAppointment(appointment_id: string, confirmation_token: string) {
        const appointment = await AppointmentRepository.findByIdAndToken(appointment_id, confirmation_token)

        if (!appointment) {
            const err = new Error("Appointment not found");
            err.name = "NotFoundError";
            throw err;
        }

        const start = Math.min(...appointment.appointment_services.map(s => s.start_time.getTime()))
        if ((start - Date.now()) / 36e5 < 24) {
            const err = new Error("Cancellation window has passed");
            err.name = "BadRequestError";
            throw err;
        }
        await AppointmentRepository.updateAppointment(appointment_id)
    }
}
