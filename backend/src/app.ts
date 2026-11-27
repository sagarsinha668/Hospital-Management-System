import "./config/timezone"; // must stay first: sets process time zone
import express, { Application } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRoutes from "./routes/userRoutes";
import hospitalRoutes from "./routes/hospitalRoutes";
import slotRoutes from "./routes/slotRoutes";
import patientRoutes from "./routes/patientRoutes";
import visitRoutes from "./routes/visitRoutes";

import appointmentRoutes from "./routes/appointmentRoutes";
import metadataRoutes from "./routes/metadataRoutes";
import leadRoutes from "./routes/leadRoutes";
import bookingRoutes from "./routes/bookingRoutes";
import anylyticsRoutes from "./routes/analyticsRoutes";
import pharmacistRoutes from "./routes/pharmacistRoutes";
import { connectDB } from "./config/db";
import { startKeepAlive, getKeepAliveStatus } from "./utils/keepAlive";

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Global middlewares
app.use(
  cors({
    origin: true, // In production, replace with actual allowed origins
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());

// Health check: deploy verification and uptime pings (keeps free Render instances awake)
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timezone: process.env.TZ,
    serverTime: new Date().toString(),
    keepAlive: getKeepAliveStatus(),
  });
});

// Route mounting
app.use("/api/users", userRoutes);
app.use("/api/hospitals", hospitalRoutes);
app.use("/api/slots", slotRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/visits", visitRoutes);

app.use("/api/appointments", appointmentRoutes);
app.use("/api/metadata", metadataRoutes);
app.use("/api/public/booking", bookingRoutes); // Public booking routes (no auth)
app.use("/api/analytics", anylyticsRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/pharmacist", pharmacistRoutes);

connectDB();

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  startKeepAlive();
});
