import documentRoutes from "./routes/documentRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import express from "express";
import cors from "cors";
import chatRoutes from "./routes/chatRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
  res.send("Exam Prep Assistant is running!");
});

app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

app.use("/api", authRoutes);

app.use("/api", chatRoutes);

app.use("/api", bookingRoutes);

app.use("/api", documentRoutes);

app.use(errorHandler);

export default app;