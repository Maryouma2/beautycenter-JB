import { getAllservice } from "@/services/Service.service"
import { NextRequest, NextResponse } from "next/server"

export async function GET(){

    try {
        const service = await getAllservice()
        return NextResponse.json(service)
    }
    catch (error) {
        return NextResponse.json(
            { error: "Failed to fetch services" },
            { status: 500 }
        )
    }

}