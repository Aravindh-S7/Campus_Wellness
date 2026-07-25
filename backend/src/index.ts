import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { createServer } from "http";
import { Server } from "socket.io";

import { config } from "./config/env";
import { rateLimit } from "./middleware/rateLimit";
import { errorHandler } from "./middleware/error";

import authRoutes from "./routes/auth.routes";
import checkinRoutes from "./routes/checkin.routes";
import triageRoutes from "./routes/triage.routes";
import chatRoutes from "./routes/chat.routes";
import escalationRoutes from "./routes/escalation.routes";
import resourcesRoutes from "./routes/resources.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import followupRoutes from "./routes/followup.routes";

import { setupSocketHandlers } from "./socket/handlers";

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan("combined"));
app.use(express.json());
app.use(rateLimit);

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/checkin", checkinRoutes);
app.use("/api/triage", triageRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/escalation", escalationRoutes);
app.use("/api/resources", resourcesRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/followup", followupRoutes);

// Error handler
app.use(errorHandler);

// Socket.io
setupSocketHandlers(io);

// Start server
httpServer.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
  console.log(`Health check: http://localhost:${config.port}/health`);
});

export { app, httpServer, io };
