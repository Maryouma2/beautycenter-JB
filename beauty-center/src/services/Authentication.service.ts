import config from '../config/index'
import jwt from 'jsonwebtoken'
export class AuthenticationService{

  constructor(
    private secretkey = config.auth.secret,
    private tokenExpiration=config.auth.tokenExpiration
  ){}
  //1. generate token
  generateToken(userId:string):string{
    return jwt.sign(
        {userId},
        this.secretkey,
        {expiresIn:this.tokenExpiration}
    )
  }
}