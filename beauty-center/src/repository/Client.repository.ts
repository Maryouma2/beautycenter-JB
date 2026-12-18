import { prisma } from "@/lib/db"

export class clientRepository{
    static async findOrCreate(name:string,phone_number:string){
        return prisma.client.upsert({
        where: {phone_number},
        update: {},              
        create: { name, phone_number },
        }
        )

    }
}