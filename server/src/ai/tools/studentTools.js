import { tool } from "@langchain/core/tools";
import { z } from "zod";
import Progress from "../../models/Progress.js";
import User from "../../models/User.js";
import Booking from "../../models/Booking.js";

export const getStudentProgress = tool(
  async ({ studentId }) => {
    const progress = await Progress.findOne({ studentId });

    if (!progress) {
      return JSON.stringify({ error: "Student not found" });
    }

    const user = await User.findOne({ studentId });
    const marks = Object.fromEntries(progress.marks.map((m) => [m.topic, m.mark]));
    const weakTopics = Object.entries(marks)
      .filter(([, mark]) => mark < 60)
      .map(([topic]) => topic);

    return JSON.stringify({ name: user?.name ?? studentId, marks, weakTopics });
  },
  {
    name: "getStudentProgress",
    description:
      "Get a student's marks for each Physics topic, and the topics where the student is weak.",
    schema: z.object({
      studentId: z.string().describe("The student ID, for example S101"),
    }),
  }
);

export const bookDoubtSession = tool(
  async ({ studentId, topic, date }) => {
    const booking = await Booking.create({ studentId, topic, date, status: "pending" });

    return JSON.stringify({
      message: "Booking request created. A teacher must approve it.",
      booking: {
        id: String(booking._id),
        topic: booking.topic,
        date: booking.date,
        status: booking.status,
      },
    });
  },
  {
    name: "bookDoubtSession",
    description:
      "Request a doubt-clearing session with a teacher. The booking stays pending until a teacher approves it.",
    schema: z.object({
      studentId: z.string().describe("The student ID, for example S101"),
      topic: z.string().trim().min(1).max(100).describe("The Physics topic of the doubt"),
      date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must look like 2026-12-20")
        .describe("The date in YYYY-MM-DD format"),
    }),
  }
);