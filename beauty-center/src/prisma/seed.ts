import { createHash } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash as bcryptHash } from 'bcryptjs';
import { PrismaClient } from '@/app/generated/prisma/client';

const DEV_PASSWORD = 'BeautyCenter2026!';
const OWNER_2_PENDING_OTP = '654321';
const APPOINTMENT_CONFIRMATION_TOKENS = {
    completed: 'confirm-completed-001',
    confirmed: 'confirm-confirmed-002',
    pending: 'confirm-pending-003',
    expiredPending: 'confirm-expired-pending-004',
    cancelled: 'confirm-cancelled-005',
    noShow: 'confirm-no-show-006',
    multiService: 'confirm-multi-service-007',
};
const APPOINTMENT_CANCEL_TOKEN = 'cancel-cancelled-005';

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

const openDayDateAt = (daysFromToday: number, hour: number, minute = 0) => {
    const direction = daysFromToday < 0 ? -1 : 1;
    let offset = daysFromToday;

    while (dateAt(offset, 0).getDay() === 0) {
        offset += direction;
    }

    const date = dateAt(offset, hour, minute);
    return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
};

const sha256 = (value: string) =>
    createHash('sha256').update(value).digest('hex');

async function main() {
    const passwordHash = await bcryptHash(DEV_PASSWORD, 10);
    const pendingOtpHash = sha256(OWNER_2_PENDING_OTP);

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
                    email: 'maya@example.com',
                    password_hash: passwordHash,
                    email_verified_at: dateAt(-30, 9),
                },
                {
                    id: 2,
                    name: 'Sofia Bennett',
                    email: 'sofia@example.com',
                    password_hash: passwordHash,
                    otp_code_hash: pendingOtpHash,
                    otp_expires_at: dateAt(1, 23, 59),
                    otp_purpose: 'email_verification',
                    otp_attempts: 0,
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
                { id: 'client-alice', name: 'Alice Carter', email: 'alice.carter@example.com' },
                { id: 'client-ben', name: 'Ben Davis', email: 'ben.davis@example.com' },
                { id: 'client-clara', name: 'Clara Evans', email: 'clara.evans@example.com' },
                { id: 'client-daniel', name: 'Daniel Flores', email: 'daniel.flores@example.com' },
                { id: 'client-emma', name: 'Emma Green', email: 'emma.green@example.com' },
            ],
        });

        await tx.appointment.createMany({
            data: [
                {
                    id: 'appointment-completed',
                    client_id: 'client-alice',
                    date: openDayDateAt(-14, 10),
                    status: 'completed',
                    confirmation_token_hash: sha256(APPOINTMENT_CONFIRMATION_TOKENS.completed),
                    confirmation_expires_at: dateAt(-13, 23, 59),
                },
                {
                    id: 'appointment-confirmed',
                    client_id: 'client-ben',
                    date: openDayDateAt(9, 10),
                    status: 'confirmed',
                    confirmation_token_hash: sha256(APPOINTMENT_CONFIRMATION_TOKENS.confirmed),
                    confirmation_expires_at: dateAt(30, 23, 59),
                    confirmed_at: dateAt(0, 9),
                },
                {
                    id: 'appointment-pending',
                    client_id: 'client-clara',
                    date: openDayDateAt(2, 13),
                    status: 'pending',
                    confirmation_token_hash: sha256(APPOINTMENT_CONFIRMATION_TOKENS.pending),
                    confirmation_expires_at: dateAt(2, 23, 59),
                    confirmed_at: null,
                },
                {
                    id: 'appointment-expired-pending',
                    client_id: 'client-clara',
                    date: openDayDateAt(16, 12),
                    status: 'pending',
                    confirmation_token_hash: sha256(APPOINTMENT_CONFIRMATION_TOKENS.expiredPending),
                    confirmation_expires_at: dateAt(-1, 23, 59),
                    confirmed_at: null,
                },
                {
                    id: 'appointment-cancelled',
                    client_id: 'client-daniel',
                    date: openDayDateAt(23, 11),
                    status: 'cancelled',
                    confirmation_token_hash: sha256(APPOINTMENT_CONFIRMATION_TOKENS.cancelled),
                    confirmation_expires_at: dateAt(-1, 23, 59),
                    cancel_token_hash: sha256(APPOINTMENT_CANCEL_TOKEN),
                    cancelled_at: dateAt(0, 9),
                },
                {
                    id: 'appointment-no-show',
                    client_id: 'client-emma',
                    date: openDayDateAt(-28, 10),
                    status: 'no_show',
                    confirmation_token_hash: sha256(APPOINTMENT_CONFIRMATION_TOKENS.noShow),
                    confirmation_expires_at: dateAt(-27, 23, 59),
                },
                {
                    id: 'appointment-multi-service',
                    client_id: 'client-emma',
                    date: openDayDateAt(30, 10),
                    status: 'confirmed',
                    confirmation_token_hash: sha256(APPOINTMENT_CONFIRMATION_TOKENS.multiService),
                    confirmation_expires_at: dateAt(30, 23, 59),
                    confirmed_at: dateAt(0, 9),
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
                    start_time: timeAt(10, 30),
                    end_time: timeAt(11, 45),
                    status: 'confirmed',
                },
                {
                    id: 'appointment-service-pending-brows',
                    appointment_id: 'appointment-pending',
                    service_id: 'service-brows',
                    start_time: timeAt(13),
                    end_time: timeAt(13, 30),
                    status: 'pending',
                },
                {
                    id: 'appointment-service-expired-pending-manicure',
                    appointment_id: 'appointment-expired-pending',
                    service_id: 'service-manicure',
                    start_time: timeAt(12),
                    end_time: timeAt(12, 45),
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
                    id: 'appointment-service-no-show-nails',
                    appointment_id: 'appointment-no-show',
                    service_id: 'service-nails',
                    start_time: timeAt(10),
                    end_time: timeAt(11),
                    status: 'no_show',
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
    console.log('Development login password:', DEV_PASSWORD);
    console.log('Maya login:', 'maya@example.com');
    console.log('Sofia login:', 'sofia@example.com');
    console.log('Sofia email-verification OTP:', OWNER_2_PENDING_OTP);
    console.log('Appointment confirmation tokens:', APPOINTMENT_CONFIRMATION_TOKENS);
    console.log('Appointment cancellation token:', APPOINTMENT_CANCEL_TOKEN);
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
