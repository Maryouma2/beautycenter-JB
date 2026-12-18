import { findAllService } from "@/repository/Service.repository";

export async function getAllservice(){
    const service=await findAllService()
    return service
}