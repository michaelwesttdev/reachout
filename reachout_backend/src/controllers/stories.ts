// controllers/storyController.ts
import { Request, Response } from "express";
import db from "../utils/db";

/**
 * Create a new story
 */
export async function createStory(req: Request, res: Response) {
  try {
    const { title, content, emoji, category, mood } = req.body;

    const story = await db.story.create({
      data: {
        authorId: (req as any).user.id, // assuming auth middleware attaches user
        title,
        content,
        emoji,
        category,
        mood,
        likes: 0,
      },
    });

    res.status(201).json(story);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: "Failed to create story" });
  }
}

/**
 * Get all stories
 */
export async function getStories(req: Request, res: Response) {
  try {
    const stories = await db.story.findMany({
      include: { author: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(stories);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch stories" });
  }
}

/**
 * Get a single story by ID
 */
export async function getStoryById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const story = await db.story.findUnique({
      where: { id },
      include: { author: true },
    });

    if (!story) return res.status(404).json({ error: "Story not found" });

    res.json(story);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch story" });
  }
}

/**
 * Update a story
 */
export async function updateStory(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const { title, content, emoji, category, mood } = req.body;

    // Ensure user owns the story
    const story = await db.story.findUnique({ where: { id } });
    if (!story) return res.status(404).json({ error: "Story not found" });
    if (story.authorId !== (req as any).user.id) {
      return res.status(403).json({ error: "Not authorized to update this story" });
    }

    const updated = await db.story.update({
      where: { id },
      data: { title, content, emoji, category, mood },
    });

    res.json(updated);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: "Failed to update story" });
  }
}

/**
 * Delete a story
 */
export async function deleteStory(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const story = await db.story.findUnique({ where: { id } });
    if (!story) return res.status(404).json({ error: "Story not found" });
    if (story.authorId !== (req as any).user.id) {
      return res.status(403).json({ error: "Not authorized to delete this story" });
    }

    await db.story.delete({ where: { id } });

    res.json({ message: "Story deleted successfully" });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete story" });
  }
}

/**
 * Like a story
 */
export async function likeStory(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const updated = await db.story.update({
      where: { id },
      data: { likes: { increment: 1 } },
    });

    res.json(updated);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: "Failed to like story" });
  }
}
