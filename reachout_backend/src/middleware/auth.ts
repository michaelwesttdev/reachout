// middlewares/auth.ts
import { Request, Response, NextFunction } from "express";
import { verifyJWT } from "../utils/jwt";
import { Role, User } from "../../generated/prisma";
import { JWTSessionPayload } from "../types/auth";
import db from "../utils/db";

export interface AuthRequest extends Request {
  user?: User
}
export interface TokenRequest extends Request {
  session?: {
    id:string,
  };
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const auth = req.headers.authorization;

    const token = auth.split(" ")[1];
    console.log(token) 
    if (!token) {
      console.log("returning null")
      return res.json({ok:false, message: "Unauthorized: No token provided",status:401 });
    }
    const decoded = await verifyJWT<JWTSessionPayload>(token);
    const session = await db.session.findFirst({
        where:{
            id:decoded.sessionId
        },
        include:{
          user:true
        }
    });

    req.user = session.user;

    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
}
export async function attachToken(req: TokenRequest, res: Response, next: NextFunction) {
  try {
    const token = req.cookies[process.env.SESSION_COOKIE_KEY]; 
    if (!token) {
      req.session = null;
      return next();
    }
    const decoded = await verifyJWT<JWTSessionPayload>(token);
    req.session = {
        id:decoded.sessionId,
    };

    next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
}
