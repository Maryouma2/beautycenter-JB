import { prisma } from "@/lib/db";


export async function findAllService(){
    return prisma.service.findMany()
}