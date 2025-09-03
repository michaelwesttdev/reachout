import { Request, Response } from "express";
import db from "../utils/db"; // your db client instance
import bcrypt from "bcrypt";
import { hashPassword } from "../utils/bcrypt";

// CREATE a professional
export const createUser = async (req: Request, res: Response) => {
  try {
    const data = req.body;

    if (!data.username || !data.password) {
      return res.status(400).json({ message: "Username and password required" });
    }

    const existing = await db.user.findUnique({ where: { username:data.username } });
    if (existing) {
      return res.status(409).json({ message: "Username already exists" });
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await db.user.create({
      data: {
        ...data,
        password:hashedPassword
      },
    });

    res.status(201).json({user,ok:true});
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating user",ok:false });
  }
};

// GET all professionals
export const getAllProfessionals = async (_req: Request, res: Response) => {
  try {
    const professionals = await db.user.findMany({
      where: { role: "Professional", isActive: true },
      include: { profile: true },
    });

    res.json({professionals,ok:true});
  } catch (error) {
    res.status(500).json({ message: "Error fetching professionals",ok:false });
  }
};
// GET all professionals
export const getAllUsers = async (_req: Request, res: Response) => {
  try {
    const users = await db.user.findMany({
      include: { profile: true },
    });

    res.json({users,ok:true});
  } catch (error) {
    res.status(500).json({ message: "Error fetching users",ok:false });
  }
};

// GET a professional by ID
export const getUserById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await db.user.findUnique({
      where: { id },
      include: { profile: true },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found",ok:false });
    }

    res.json({user,ok:true});
  } catch (error) {
    res.status(500).json({ message: "Error fetching professional",ok:false });
  }
};

// UPDATE a professional
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = req.body;
    if (data.password) {
      data.password = await hashPassword(data.password);
    }

    const user = await db.user.update({
      where: { id },
      data,
    });

    res.json({user,ok:true});
  } catch (error) {
    res.status(500).json({ message: "Error updating professional",ok:false });
  }
};

// DELETE a professional (soft delete by deactivating)
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await db.user.delete({
      where: { id },
    });

    res.json({ message: "User deleted", user,ok:true });
  } catch (error) {
    res.status(500).json({ message: "Error deleting professional",ok:false });
  }
};
// DELETE a professional (soft delete by deactivating)
export const deactivateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const user = await db.user.update({
      where: { id },
      data:{
        isActive:false
      }
    });

    res.json({ message: "User deactivated", user,ok:true });
  } catch (error) {
    res.status(500).json({ message: "Error decativating user",ok:false });
  }
};
