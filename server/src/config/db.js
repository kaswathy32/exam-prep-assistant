import dns from "node:dns";
import mongoose from "mongoose";
import { MONGODB_URI } from "./env.js";

// Some home networks cannot look up Atlas servers (SRV records).
// These public DNS servers fix that. Remove this line if your network works without it.
dns.setServers(["8.8.8.8", "1.1.1.1"]);

export async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.error("Hints:");
    console.error("- querySrv = DNS problem (see the DNS fix)");
    console.error("- bad auth = wrong database password");
    console.error("- timed out = your IP is not in Atlas Network Access");
    process.exit(1);
  }
}