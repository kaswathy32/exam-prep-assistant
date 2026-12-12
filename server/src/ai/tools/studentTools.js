import { tool } from "@langchain/core/tools";
import { z } from "zod";

// Fake data for now. Later we will use MongoDB.
const progressData = {
  S101: { name: "Anu", marks: { Motion: 85, "Newton's Laws": 52, Units: 78 } },
  S102: { name: "Ravi", marks: { Motion: 45, "Newton's Laws": 70, Units: 40 } },
};

// Fake bookings list. Later we will use MongoDB.
const bookings = [];

export const getStudentProgress = tool(
  async ({ studentId }) => {
    const student = progressData[studentId];

    if (!student) {
      return JSON.stringify({ error: "Student not found" });
    }

    const weakTopics = Object.entries(student.marks)
      .filter(([topic, mark]) => mark < 60)
      .map(([topic, mark]) => topic);

    return JSON.stringify({
      name: student.name,
      marks: student.marks,
      weakTopics,
    });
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
    const booking = {
      id: bookings.length + 1,
      studentId,
      topic,
      date,
      status: "pending",
    };

    bookings.push(booking);

    return JSON.stringify({
      message: "Booking request created. A teacher must approve it.",
      booking,
    });
  },
  {
    name: "bookDoubtSession",
    description:
      "Request a doubt-clearing session with a teacher. The booking stays pending until a teacher approves it.",
    schema: z.object({
      studentId: z.string().describe("The student ID, for example S101"),
      topic: z.string().describe("The Physics topic of the doubt"),
      date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must look like 2026-12-20")
        .describe("The date in YYYY-MM-DD format"),
    }),
  }
);