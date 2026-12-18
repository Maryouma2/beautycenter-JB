import { prisma } from "@/lib/db"

export class clientRepository {
    static async findOrCreate(name: string, email: string) {
        return prisma.client.upsert({
            where: { email },
            update: {},
            create: { name, email },
        });
    }
}