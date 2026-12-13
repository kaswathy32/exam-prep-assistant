import { Router } from "express";
import { listPending, decide, myBookings } from "../controllers/bookingController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/bookings/pending", requireAuth, requireRole("teacher"), listPending);
router.patch("/bookings/:id/decision", requireAuth, requireRole("teacher"), decide);
router.get("/my/bookings", requireAuth, requireRole("student"), myBookings);

export default router;