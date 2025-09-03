import express, { NextFunction, Response } from 'express';
import { getProfile, Login, Refresh, Register } from '../controllers/auth';
import { attachToken, requireAuth } from '../middleware/auth';
import db from '../utils/db';
import { hashPassword } from '../utils/bcrypt';

const auth_router = express.Router();

async function createSuperAdmin (req:Request,res:Response,next:NextFunction){
    const data = {
        email:process.env.SUPERUSER_EMAIL,
        fullName:process.env.SUPERUSER_NAME,
        username:process.env.SUPERUSER_USERNAME,
        password:process.env.SUPERUSER_PASSWORD,
    }
    if(!data.email||!data.fullName||!data.password||!data.username){
        return next();
    }
    const user = await db.user.findFirst({
        where:{
            email:data.email
        }
    });
    if(!user){
        await db.user.create({
            data:{
                ...data,
                password:await hashPassword(data.password),
                role:"SuperAdmin"
            }
        })
    }
    next();
}

auth_router.post("/register",Register);
auth_router.post("/login",attachToken,createSuperAdmin as any,Login);
auth_router.get("/refresh",Refresh);
auth_router.get("/profile",requireAuth,getProfile);
auth_router.get("/logout",()=>{
    console.log("logging out")
});

export const AuthRouter = auth_router;