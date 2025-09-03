import { Router } from "express";
import {
  createUser,
  getAllProfessionals,
  getUserById,
  updateUser,
  deleteUser,
  deactivateUser,
  getAllUsers,
} from "../controllers/users";
import { adminCheck } from "../middleware/isAdmin";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.post("/",requireAuth,adminCheck, createUser);
router.get("/prof", requireAuth, getAllProfessionals);
router.get("/", requireAuth,getAllUsers);
router.get("/:id", requireAuth, getUserById);
router.put("/:id", requireAuth, adminCheck,updateUser);
router.delete("/:id", requireAuth, adminCheck,deleteUser);
router.put("/deactivate/:id", requireAuth, adminCheck,deactivateUser);

export const UsersRouter =  router;
