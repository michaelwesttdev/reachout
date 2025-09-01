import express from 'express';
import { Login, Refresh, Register } from '../controllers/auth';

const auth_router = express.Router();

auth_router.post("/register",Register);
auth_router.post("/login",Login);
auth_router.get("/refresh",Refresh);
auth_router.get("/logout",()=>{
    console.log("logging out")
})

export const AuthRouter = auth_router;