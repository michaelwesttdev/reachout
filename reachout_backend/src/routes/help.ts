// routes/storyRoutes.ts
import { Router } from "express";
import {
  createHelpCenter,
  getHelpCenters,
  getCenterById,
  updateCenter,
  deleteCenter,
} from "../controllers/help";
import { requireAuth } from "../middleware/auth";
import { adminCheck } from "../middleware/isAdmin";

const router = Router();

router.post("/",requireAuth,adminCheck, createHelpCenter);
router.get("/", requireAuth,getHelpCenters);
router.get("/:id",requireAuth, getCenterById);
router.put("/:id", requireAuth,adminCheck,updateCenter);
router.delete("/:id",requireAuth,adminCheck, deleteCenter);

export const HelpCenterRouter =  router;
