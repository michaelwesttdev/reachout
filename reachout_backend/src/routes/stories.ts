// routes/storyRoutes.ts
import { Router } from "express";
import {
  createStory,
  getStories,
  getStoryById,
  updateStory,
  deleteStory,
  likeStory,
} from "../controllers/stories";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.post("/",requireAuth, createStory);
router.get("/", requireAuth,getStories);
router.get("/:id",requireAuth, getStoryById);
router.put("/:id", requireAuth,updateStory);
router.delete("/:id",requireAuth, deleteStory);
router.post("/:id/like", likeStory);

export const StoriesRouter =  router;
