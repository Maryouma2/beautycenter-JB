import dotenv from 'dotenv'
import {StringValue} from "ms"

const config={
    isDev:process.env.NODE_ENV === "development",

    auth:{
        secret: process.env.JWT_SECRET_KEY || "secret1234567890",
        tokenExpiration:(process.env.TOKEN_EXPIRATION ||'1h' )as StringValue
    }
}

export default config