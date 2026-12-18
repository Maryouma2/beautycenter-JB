import * as z from "zod";

const time = z.string().regex(/^\d{2}:\d{2}$/, "Use HH:mm, e.g. 10:00")

const appointmentServiceValidation = z.object({
    service_id: z.string(),
    start_time: time,
    end_time: time,
})

export const appointmentValidation = z.object({
    name: z.string().min(3).max(15),
    phone_number: z.string().regex(/^(\+961 ?)?\d{7,8}$/, "Enter a valid Lebanese number"),
    date: z.iso.date(),
    services: z.array(appointmentServiceValidation).min(1)

})

export type appointmentValidate = z.infer<typeof appointmentValidation>

export interface AppointmentResult {
    id: string,
    client_id: string,
    date: string,
    status: string,
    services: {
        service_id: string,
        service_name: string,
        start_time: string,
        end_time: string,
        status: string
    }[];
}

export const getAppointmentQueryValidation=z.object({
    room_id:z.coerce.number().int().optional(),
    date:z.iso.date().optional()
})

export const getAppointmentConfirmValidation=z.object({
    confirmation_token:z.string().min(1)
})

export const getAppointmentLookup=z.object({
    phone_number:z.string().regex(/^(\+961 ?)?\d{7,8}$/, "Enter a valid Lebanese number"),
})

export const cancelAppointmentSchema = z.object({
  appointment_id: z.string().min(1),
  confirmation_token: z.string().min(1),
});
