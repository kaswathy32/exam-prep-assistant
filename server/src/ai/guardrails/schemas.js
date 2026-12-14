import { z } from "zod";

export const doubtAnswerSchema = z.object({
  answer: z.string().min(1),
  topic: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  needsTeacher: z.boolean(),
});

export const chatInputSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(500, "Message is too long (maximum 500 letters)"),
});

export const chatOutputSchema = z.object({
  answer: z.string().min(1),
  agent: z.enum(["rag", "tool", "general"]),
   sources: z.array(
    z.object({
      file: z.string(),
      page: z.number().optional(),
      lines: z.object({ from: z.number(), to: z.number() }).optional(),
      distance: z.number(),
    })
  ),
  toolsUsed: z.array(z.string()),
  usedFallback: z.boolean(),
});

export const loginInputSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required").max(100),
});

export const bookingIdSchema = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid booking id");

export const bookingDecisionSchema = z.object({
  decision: z.enum(["approved", "rejected"]),
});

export const objectIdSchema = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid id");