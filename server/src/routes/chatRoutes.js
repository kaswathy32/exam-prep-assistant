import { Router } from "express";
import { chat } from "../controllers/chatController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.post("/chat", requireAuth, requireRole("student"), chat);

export default router;