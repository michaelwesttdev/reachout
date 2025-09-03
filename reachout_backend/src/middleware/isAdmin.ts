import { NextFunction, Response } from "express";
import { AuthRequest } from "./auth";
import { Role } from "../../generated/prisma";

export async function adminCheck(req: AuthRequest, res: Response, next: NextFunction) {
  try {

    const role = req.user.role;
    const adminRoles:Role[] = ["Admin","SuperAdmin"]
    if(adminRoles.some(r=>r===role)){
        return next();
    }
    throw new Error()
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
}