import { prisma } from "@/lib/db";
import { AppointmentResult, appointmentValidate, appointmentValidation } from "@/types/Appointment.type";
import { createHash, randomUUID } from "node:crypto";

const hashToken = (token: string) =>
    createHash("sha256").update(token).digest("hex");

export class AppointmentRepository {
    static async createAppointment(data: appointmentValidate & { client_id: string }): Promise<AppointmentResult> {
        const confirmationToken = randomUUID();
        const appointment = await prisma.appointment.create({
            data: {
                client_id: data.client_id,
                date: new Date(data.date),
                status: "confirmed",
                confirmation_token_hash: hashToken(confirmationToken),
                confirmation_expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
                appointment_services: {
                    create: data.services.map((s) => ({
                        service_id: s.service_id,
                        start_time: new Date(`1970-01-01T${s.start_time}:00Z`),
                        end_time: new Date(`1970-01-01T${s.end_time}:00Z`),
                        status: "confirmed",
                    })),
                },
            },
            include: {
                appointment_services: {
                    include: { service: true },
                },
            },
        })
        return {
            id: appointment.id,
            client_id: appointment.client_id,
            date: appointment.date.toISOString().slice(0, 10),
            status: appointment.status,
            confirmation_token: confirmationToken,
            services: appointment.appointment_services.map((service) => ({
                service_id: service.service_id,
                service_name: service.service.name,
                start_time: service.start_time.toISOString().slice(11, 16),
                end_time: service.end_time.toISOString().slice(11, 16),
                status: service.status,
            })),

        }
    }

    static async getAppointment(room_id?: number, date?: string): Promise<AppointmentResult[]> {
        const appointments = await prisma.appointment.findMany({
            where: {
                date: date ? new Date(date) : undefined,
                appointment_services: room_id
                    ? { some: { service: { room_id } } }/*
some is a built-in Prisma relation filter. You don't import it.
It is used when filtering on a one-to-many relation (one appointment has many appointment_services).
Meaning: return the record if at least one related item matches.
Related keywords: every (all items match) and none (no item matches)*/
                    : undefined,
            },
            include: {
                appointment_services: {
                    include: { service: true },
                },
            },
        });

        return appointments.map((appointment) => ({
            id: appointment.id,
            client_id: appointment.client_id,
            date: appointment.date.toISOString().slice(0, 10),
            status: appointment.status,
            services: appointment.appointment_services.map((service) => ({
                service_id: service.service_id,
                service_name: service.service.name,
                start_time: service.start_time.toISOString().slice(11, 16),
                end_time: service.end_time.toISOString().slice(11, 16),
                status: service.status,
            })),
        }));
    }

    static async getConfirmationAppointment(confirmationToken: string): Promise<AppointmentResult | null> {

        const appointment = await prisma.appointment.findUnique({
            where: {
                confirmation_token_hash: hashToken(confirmationToken),
            },
            include: {
                appointment_services: {
                    include: { service: true },
                },
            },
        });

        if (!appointment) return null;

        return {
            id: appointment.id,
            client_id: appointment.client_id,
            date: appointment.date.toISOString().slice(0, 10),
            status: appointment.status,
            services: appointment.appointment_services.map((service) => ({
                service_id: service.service_id,
                service_name: service.service.name,
                start_time: service.start_time.toISOString().slice(11, 16),
                end_time: service.end_time.toISOString().slice(11, 16),
                status: service.status,
            })),
        };
    }

    static async getLookupAppointment(email: string): Promise<AppointmentResult[]> {

        const appointment = await prisma.appointment.findMany({
            where: {
                client: {
                    email,
                },
            },
            include: {
                appointment_services: {
                    include: { service: true },
                },
            },
        });

        return appointment.map((appointment) => ({
            id: appointment.id,
            client_id: appointment.client_id,
            date: appointment.date.toISOString().slice(0, 10),
            status: appointment.status,
            services: appointment.appointment_services.map((s) => ({
                service_id: s.service_id,
                service_name: s.service.name,
                start_time: s.start_time.toISOString().slice(11, 16),
                end_time: s.end_time.toISOString().slice(11, 16),
                status: s.status,
            })),
        }));
    }

    static async updateAppointment(appointment_id: string): Promise<void> {
        await prisma.appointment.update({
            where: { id: appointment_id },
            data: {
                status: "cancelled",
                appointment_services: {
                    updateMany: {
                        where: {},
                        data: { status: "cancelled" },
                    }
                }
            }
        });
    }

    static async findByIdAndToken(appointment_id: string, confirmationToken: string) {
        return prisma.appointment.findFirst({
            where: {
                id: appointment_id,
                confirmation_token_hash: hashToken(confirmationToken),
            },
            include: {
                appointment_services: true
            }
        })
    }
}