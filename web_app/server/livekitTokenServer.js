import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { AccessToken } from "livekit-server-sdk";

dotenv.config();

const app = express();
app.use(cors());

const LIVEKIT_URL = process.env.LIVEKIT_URL;
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY;
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET;

if (!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
  console.warn(
    "LIVEKIT_URL, LIVEKIT_API_KEY, or LIVEKIT_API_SECRET is missing. " +
      "Set them in web_app/.env"
  );
}

app.get("/api/connection-details", async (req, res) => {
  try {
    const roomName = "voice_assistant_room_4324";
    const identity = "web_user_" + Math.random().toString(36).slice(2, 8);

    const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
      identity,
      ttl: "15m",
    });
    const grant = {
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canPublishData: true,
      canSubscribe: true,
    };
    at.addGrant(grant);

    const token = await at.toJwt();
    return res.json({
      serverUrl: LIVEKIT_URL,
      participantToken: token,
      roomName,
      identity,
    });
  } catch (err) {
    console.error("Error generating LiveKit token:", err);
    return res.status(500).json({ error: "Failed to create token" });
  }
});

const PORT = process.env.LIVEKIT_TOKEN_PORT || 4000;
app.listen(PORT, () => {
  console.log(
    `LiveKit token server running at http://localhost:${PORT}/api/connection-details`
  );
});

