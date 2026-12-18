import { findAllService } from "@/repository/service.repository";

export async function getAllservice(){
    const service=await findAllService()
    return service
}