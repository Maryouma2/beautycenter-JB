import { TokenPayload } from '@/config/type'
import config from '../config/index'
import jwt, { TokenExpiredError } from 'jsonwebtoken'
import { error } from 'console'
import { InvalidTokenException, TokenExpiredException } from '@/util/exceptions/http/AuthenticationException'
export class AuthenticationService {

  constructor(
    private secretkey = config.auth.secret,
    private tokenExpiration = config.auth.tokenExpiration
  ) { }
  //1. generate token
  generateToken(userId: string): string {
    return jwt.sign(
      { userId },
      this.secretkey,
      { expiresIn: this.tokenExpiration }
    )
  }

  //2. verfiy token

  verify(token: string): TokenPayload {
    try {
      return jwt.verify(token, this.secretkey) as TokenPayload
    }
    catch (e: any) {
      if (error instanceof jwt.TokenExpiredError){
        throw new TokenExpiredException();
      }

      if(error instanceof jwt.JsonWebTokenError){
        throw new InvalidTokenException()
      }

      throw new Error('Token verification failed')
    }
  }

  clear(){
    
  }
}