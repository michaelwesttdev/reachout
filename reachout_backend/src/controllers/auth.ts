import { NextFunction, Request, Response } from "express";
import db from "../utils/db";
import { ValidationError } from "../types/errors";
import { hashPassword, verify } from "../utils/bcrypt";
import { generateJWT, generateRefreshJWT, verifyJWT } from "../utils/jwt";
import { addHours } from 'date-fns';
import { StatusCodes, ReasonPhrases } from "http-status-codes";
import { TokenRequest,AuthRequest } from "../middleware/auth";
import { JWTSessionPayload } from "../types/auth";

export async function Login(req: TokenRequest, res: Response) {
    const { username, password } = req.body;
    try {
        if(req.session){
            return res.json({
            ok: true,
            message: "Login Successfull"
        }).status(StatusCodes.OK)
        }
        const user = await db.user.findFirst({
            where: {
                username
            }
        });
        if (!user) throw new ValidationError("User not Found");
        const isPasswordCorrect = await verify(user.password, password);
        if (!isPasswordCorrect) throw new ValidationError("Incorrect Password");
        const token = await generateJWT({ userId: user.id, userEmail: user?.email || "", userName: user.username, userRole: user.role });
        const refreshToken = await generateRefreshJWT({ userId: user.id, userEmail: user?.email || "", userName: user.username, userRole: user.role });
        const session = await db.session.create({
            data: {
                userId: user.id,
                token,
                refreshToken,
                expiresAt: addHours(new Date(), 1)
            }
        });
        const sessionToken = await generateJWT({ sessionId: session.id });
        res.cookie(process.env.SESSION_COOKIE_KEY, sessionToken, {
            maxAge: addHours(new Date(), 24).getMilliseconds(),
            secure: process.env.NODE_ENV === "production",
            httpOnly:true,
            sameSite: "lax",
            path: "/"
        });
        return res.json({
            ok: true,
            message: "Login Successfull"
        }).status(StatusCodes.OK)
    } catch (error) {
        console.error("Login Error at src/controllers/auth.ts:Login: \n", error);
        return res.json({
            ok: false,
            message: ReasonPhrases.INTERNAL_SERVER_ERROR
        }).status(StatusCodes.INTERNAL_SERVER_ERROR)
    }
}
export async function Register(req: Request, res: Response) {
    const { username, password } = req.body;
    try {
        const existingUser = await db.user.findFirst({
            where: {
                username
            }
        });
        if (existingUser) throw new Error("User already exists Found");
        const hashedPassword = await hashPassword(password);
        const newUser = await db.user.create({
            data: {
                username,
                password: hashedPassword
            }
        });
        if (!newUser) throw new Error("User creation Problem")
        const token = await generateJWT({ userId: newUser.id, userEmail: newUser?.email || "", userName: newUser.username, userRole: newUser.role });
        const refreshToken = await generateRefreshJWT({ userId: newUser.id, userEmail: newUser?.email || "", userName: newUser.username, userRole: newUser.role });
        const session = await db.session.create({
            data: {
                userId: newUser.id,
                token,
                refreshToken,
                expiresAt: addHours(new Date(), 1)
            }
        });
        const sessionToken = await generateJWT({ sessionId: session.id });
        res.cookie("reachout_session", sessionToken, {
            maxAge: addHours(new Date(), 1).getMilliseconds(),
            secure: process.env.NODE_ENV === "production",
            sameSite: "none",
            path: "/"
        });
        return res.json({
            ok: true,
            message: "Registration Successfull"
        }).status(StatusCodes.OK)
    } catch (error) {
        console.error("Login Error at src/controllers/auth.ts:Register: \n", error);
        return res.json({
            ok: false,
            message: ReasonPhrases.INTERNAL_SERVER_ERROR
        }).status(StatusCodes.INTERNAL_SERVER_ERROR)
    }
}
export async function Refresh(req: Request, res: Response, next: NextFunction) {
    try {
        // get cookie
        const sessionCookieKey = process.env.SESSION_COOKIE_KEY!;
        const sessionToken = req.cookies?.[sessionCookieKey];

        if (!sessionToken) {
            return res.status(StatusCodes.UNAUTHORIZED).json({
                ok: false,
                message: "No session token"
            });
        }

        // verify JWT session token
        let decoded: JWTSessionPayload;
        try {
            decoded = await verifyJWT<JWTSessionPayload>(sessionToken);
        } catch (err) {
            return res.status(StatusCodes.UNAUTHORIZED).json({
                ok: false,
                message: "Invalid or expired session token"
            });
        }

        const sessionId = decoded.sessionId;
        if (!sessionId) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                ok: false,
                message: "SessionId missing in token"
            });
        }

        // look up session in DB
        const session = await db.session.findUnique({
            where: { id: sessionId },
            include: { user: true },
        });

        if (!session || new Date(session.expiresAt) < new Date()) {
            return res.status(StatusCodes.UNAUTHORIZED).json({
                ok: false,
                message: "Session not found or expired"
            });
        }

        // issue a new access token
        const newAccessToken = await generateJWT({
            userId: session.userId,
            userEmail: session.user?.email || "",
            userName: session.user.username,
            userRole: session.user.role,
        });

        // extend session expiry
        const updated = await db.session.update({
            where: { id: sessionId },
            data: { 
                token: newAccessToken,
                expiresAt: addHours(new Date(), 1)
            }
        });

        return res.status(StatusCodes.OK).json({
            ok: true,
            accessToken: newAccessToken,
            message: "Token refreshed"
        });

    } catch (error) {
        console.error("Refresh Error:", error);
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            ok: false,
            message: ReasonPhrases.INTERNAL_SERVER_ERROR
        });
    }
}
export async function getProfile(req: AuthRequest, res: Response){
    const user = req.user;
    return res.json({
            ok: true,
            message: ReasonPhrases.OK,
            profile:user,
        }).status(StatusCodes.OK)
}
