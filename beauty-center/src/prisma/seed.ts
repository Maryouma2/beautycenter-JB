import { PrismaClient } from '@/app/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const dateAt = (daysFromToday: number, hour: number, minute = 0) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + daysFromToday);
    date.setHours(hour, minute, 0, 0);
    return date;
};

const timeAt = (hour: number, minute = 0) =>
    new Date(Date.UTC(1970, 0, 1, hour, minute));

async function main() {
    await prisma.$transaction(async (tx) => {
        await tx.appointmentService.deleteMany();
        await tx.appointment.deleteMany();
        await tx.openingHours.deleteMany();
        await tx.service.deleteMany();
        await tx.room.deleteMany();
        await tx.owner.deleteMany();
        await tx.client.deleteMany();

        await tx.owner.createMany({
            data: [
                {
                    id: 1,
                    name: 'Maya Johnson',
                    phone: '+1 555 010 1001',
                    otp_code: '246810',
                    otp_expires_at: dateAt(0, 23, 59),
                    otp_verified_at: dateAt(0, 9, 15),
                },
                {
                    id: 2,
                    name: 'Sofia Bennett',
                    phone: '+1 555 010 1002',
                },
            ],
        });

        await tx.openingHours.createMany({
            data: [
                { owner_id: 1, day_of_week: 1, open_time: timeAt(9), close_time: timeAt(18) },
                { owner_id: 1, day_of_week: 2, open_time: timeAt(9), close_time: timeAt(18) },
                { owner_id: 1, day_of_week: 3, open_time: timeAt(10), close_time: timeAt(19) },
                { owner_id: 1, day_of_week: 4, open_time: timeAt(9), close_time: timeAt(18) },
                { owner_id: 1, day_of_week: 5, open_time: timeAt(9), close_time: timeAt(16) },
                { owner_id: 1, day_of_week: 6, open_time: timeAt(10), close_time: timeAt(14) },
                { owner_id: 1, day_of_week: 0, open_time: timeAt(0), close_time: timeAt(0), is_closed: true },
                { owner_id: 2, day_of_week: 1, open_time: timeAt(10), close_time: timeAt(17) },
                { owner_id: 2, day_of_week: 2, open_time: timeAt(10), close_time: timeAt(17) },
                { owner_id: 2, day_of_week: 3, open_time: timeAt(10), close_time: timeAt(17) },
            ],
        });

        await tx.room.createMany({
            data: [
                { id: 1, name: 'Serenity Room' },
                { id: 2, name: 'Glow Studio' },
                { id: 3, name: 'Nail Bar' },
            ],
        });

        await tx.service.createMany({
            data: [
                {
                    id: 'service-facial',
                    name: 'Signature Facial',
                    price: 85,
                    description: 'A cleansing and hydrating facial tailored to the skin.',
                    duration_minutes: 60,
                    room_id: 1,
                },
                {
                    id: 'service-massage',
                    name: 'Relaxation Massage',
                    price: 110,
                    description: 'A full-body massage focused on releasing everyday tension.',
                    duration_minutes: 75,
                    room_id: 1,
                },
                {
                    id: 'service-brows',
                    name: 'Brow Shaping',
                    price: 35,
                    description: null,
                    duration_minutes: 30,
                    room_id: 2,
                },
                {
                    id: 'service-manicure',
                    name: 'Classic Manicure',
                    price: 45,
                    description: 'Nail shaping, cuticle care, and polish.',
                    duration_minutes: 45,
                    room_id: 3,
                },
                {
                    id: 'service-nails',
                    name: 'Gel Manicure',
                    price: 65,
                    description: 'A durable gel finish with a choice of seasonal colors.',
                    duration_minutes: 60,
                    room_id: 3,
                },
            ],
        });

        await tx.client.createMany({
            data: [
                { id: 'client-alice', name: 'Alice Carter', phone_number: '+1 555 020 2001' },
                { id: 'client-ben', name: 'Ben Davis', phone_number: '+1 555 020 2002' },
                { id: 'client-clara', name: 'Clara Evans', phone_number: '+1 555 020 2003' },
                { id: 'client-daniel', name: 'Daniel Flores', phone_number: '+1 555 020 2004' },
                { id: 'client-emma', name: 'Emma Green', phone_number: '+1 555 020 2005' },
            ],
        });

        await tx.appointment.createMany({
            data: [
                {
                    id: 'appointment-completed',
                    client_id: 'client-alice',
                    date: dateAt(-14, 10),
                    status: 'completed',
                    confirmation_token: 'confirm-completed-001',
                },
                {
                    id: 'appointment-confirmed',
                    client_id: 'client-ben',
                    date: dateAt(1, 13, 30),
                    status: 'confirmed',
                    confirmation_token: 'confirm-confirmed-002',
                },
                {
                    id: 'appointment-pending',
                    client_id: 'client-clara',
                    date: dateAt(3, 15),
                    status: 'pending',
                    confirmation_token: 'confirm-pending-003',
                },
                {
                    id: 'appointment-cancelled',
                    client_id: 'client-daniel',
                    date: dateAt(-3, 11),
                    status: 'cancelled',
                    confirmation_token: 'confirm-cancelled-004',
                },
                {
                    id: 'appointment-multi-service',
                    client_id: 'client-emma',
                    date: dateAt(7, 10),
                    status: 'confirmed',
                    confirmation_token: 'confirm-multi-005',
                },
            ],
        });

        await tx.appointmentService.createMany({
            data: [
                {
                    id: 'appointment-service-completed-facial',
                    appointment_id: 'appointment-completed',
                    service_id: 'service-facial',
                    start_time: timeAt(10),
                    end_time: timeAt(11),
                    status: 'completed',
                },
                {
                    id: 'appointment-service-confirmed-massage',
                    appointment_id: 'appointment-confirmed',
                    service_id: 'service-massage',
                    start_time: timeAt(13, 30),
                    end_time: timeAt(14, 45),
                    status: 'confirmed',
                },
                {
                    id: 'appointment-service-pending-brows',
                    appointment_id: 'appointment-pending',
                    service_id: 'service-brows',
                    start_time: timeAt(15),
                    end_time: timeAt(15, 30),
                    status: 'pending',
                },
                {
                    id: 'appointment-service-cancelled-manicure',
                    appointment_id: 'appointment-cancelled',
                    service_id: 'service-manicure',
                    start_time: timeAt(11),
                    end_time: timeAt(11, 45),
                    status: 'cancelled',
                },
                {
                    id: 'appointment-service-multi-facial',
                    appointment_id: 'appointment-multi-service',
                    service_id: 'service-facial',
                    start_time: timeAt(10),
                    end_time: timeAt(11),
                    status: 'confirmed',
                },
                {
                    id: 'appointment-service-multi-brows',
                    appointment_id: 'appointment-multi-service',
                    service_id: 'service-brows',
                    start_time: timeAt(11),
                    end_time: timeAt(11, 30),
                    status: 'confirmed',
                },
            ],
        });
    });

    console.log('Seeded owners, opening hours, rooms, services, clients, and appointments.');
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });