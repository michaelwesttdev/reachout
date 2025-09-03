// controllers/storyController.ts
import { Request, Response } from "express";
import db from "../utils/db";
import { HelpCenterType } from "../../generated/prisma";

/**
 * Create a new story
 */
export async function createHelpCenter(req: Request, res: Response) {
  try {
    const { name, address, type, hours,phone, latitude,longitude } = req.body;

    const center = await db.helpCenter.create({
      data: {
        name, address, type:type as HelpCenterType, hours,phone, latitude:parseFloat(latitude),longitude:parseFloat(longitude),rating:5
      },
    });

    res.status(201).json(center);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: "Failed to create help center" });
  }
}

/**
 * Get all stories
 */
export async function getHelpCenters(req: Request, res: Response) {
  try {
    const centers = await db.helpCenter.findMany({
      orderBy: { createdAt: "desc" },
    });

    res.json(centers);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch help centers" });
  }
}

/**
 * Get a single story by ID
 */
export async function getCenterById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const center = await db.helpCenter.findUnique({
      where: { id },
    });

    if (!center) return res.status(404).json({ error: "center not found" });

    res.json(center);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch center" });
  }
}

/**
 * Update a story
 */
export async function updateCenter(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { name, address, type, hours,phone, latitude,longitude} = req.body;

    const updated = await db.helpCenter.update({
      where: { id },
      data: { name, address, type, hours,phone, latitude,longitude },
    });

    res.json(updated);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: "Failed to update center" });
  }
}

/**
 * Delete a story
 */
export async function deleteCenter(req: Request, res: Response) {
  try {
    const { id } = req.params;

    await db.helpCenter.delete({ where: { id } });

    res.json({ message: "Center deleted successfully" });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete center" });
  }
}