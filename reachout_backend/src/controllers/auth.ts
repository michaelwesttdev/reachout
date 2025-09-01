import { Request, Response } from "express";
import db from "../utils/db";
import { ValidationError } from "../types/errors";
import { hashPassword, verify } from "../utils/bcrypt";
import { generateJWT } from "../utils/jwt";
import {addHours} from 'date-fns';
import { StatusCodes,ReasonPhrases } from "http-status-codes";

export async function Login(req:Request,res:Response){
    const {username,password} = req.body;
    try {
        const user = await db.user.findFirst({
            where:{
                username
            }
        });
        if(!user) throw new ValidationError("User not Found");
        const isPasswordCorrect = await verify(user.password,password);
        if(!isPasswordCorrect) throw new ValidationError("Incorrect Password");
        const token = await generateJWT({userId:user.id,userEmail:user?.email||"",userName:user.username,userRole:user.role});
        const session = await db.session.create({
            data:{
                userId:user.id,
                token,
                expiresAt: addHours(new Date(),1)
            }
        });
        const sessionToken = await generateJWT({sessionId:session.id});
        res.cookie(process.env.SESSION_COOKIE_KEY,sessionToken,{
            maxAge:addHours(new Date(),1).getMilliseconds(),
            httpOnly:true,
            secure:true,
            sameSite:"lax"
        });
        return res.json({
            ok:true,
            message:"Login Successfull"
        }).status(StatusCodes.OK)
    } catch (error) {
        console.error("Login Error at src/controllers/auth.ts:Login: \n",error);
        return res.json({
            ok:false,
            message:ReasonPhrases.INTERNAL_SERVER_ERROR
        }).status(StatusCodes.INTERNAL_SERVER_ERROR)
    }
}
export async function Register(req:Request,res:Response){
    const {username,password} = req.body;
    try {
        const existingUser = await db.user.findFirst({
            where:{
                username
            }
        });
        if(existingUser) throw new Error("User already exists Found");
        const hashedPassword = await hashPassword(password);
        const newUser = await db.user.create({
            data:{
                username,
                password:hashedPassword
            }
        });
        if(!newUser) throw new Error("User creation Problem")
        const token = await generateJWT({userId:newUser.id,userEmail:newUser?.email||"",userName:newUser.username,userRole:newUser.role});
        const session = await db.session.create({
            data:{
                userId:newUser.id,
                token,
                expiresAt: addHours(new Date(),1)
            }
        });
        const sessionToken = await generateJWT({sessionId:session.id});
        res.cookie("reachout_session",sessionToken,{
            maxAge:addHours(new Date(),1).getMilliseconds(),
            httpOnly:true,
            secure:true,
            sameSite:"lax"
        });
        return res.json({
            ok:true,
            message:"Registration Successfull"
        }).status(StatusCodes.OK)
    } catch (error) {
        console.error("Login Error at src/controllers/auth.ts:Register: \n",error);
        return res.json({
            ok:false,
            message:ReasonPhrases.INTERNAL_SERVER_ERROR
        }).status(StatusCodes.INTERNAL_SERVER_ERROR)
    }
}
export async function Refresh(req:Request,res:Response){
    const cookie = req.cookies.get(process.env.SESSION_COOKIE_KEY);
}
