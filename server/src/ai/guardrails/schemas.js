import { z } from "zod";

export const doubtAnswerSchema = z.object({
  answer: z.string().min(1),
  topic: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  needsTeacher: z.boolean(),
});