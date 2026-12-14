import Booking from "../models/Booking.js";
import { bookingIdSchema, bookingDecisionSchema } from "../ai/guardrails/schemas.js";

export async function listPending(req, res, next) {
  try {
    const bookings = await Booking.find({ status: "pending" }).sort({ createdAt: 1 });
    res.json({ bookings });
  } catch (error) {
    next(error);
  }
}

export async function decide(req, res, next) {
  try {
    const id = bookingIdSchema.safeParse(req.params.id);
    const input = bookingDecisionSchema.safeParse(req.body);

    if (!id.success || !input.success) {
      return res.status(400).json({ error: "Invalid input" });
    }

    const booking = await Booking.findOneAndUpdate(
      { _id: id.data, status: "pending" },
      { status: input.data.decision, reviewedBy: req.user.id, reviewedAt: new Date() },
      { returnDocument: "after" }
    );

    if (!booking) {
      return res.status(404).json({ error: "Pending booking not found" });
    }

    res.json({ booking });
  } catch (error) {
    next(error);
  }
}

export async function myBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ studentId: req.user.studentId }).sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) {
    next(error);
  }
}