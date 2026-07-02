import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";
import { AVAILABLE_SLOTS, buildFallbackReply, detectRequestedSlot } from "./logic.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

dotenv.config({ path: path.join(projectRoot, ".env.local") });
dotenv.config({ path: path.resolve(projectRoot, "../../../../.env.local") });

const app = express();
app.use(express.json());

const model = process.env.OPENAI_MODEL || "gpt-5.4-mini";
const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

async function generateBookingReply(message, history = []) {
  const fallback = buildFallbackReply(message);
  if (!client) return { ...fallback, source: "demo" };

  try {
    const response = await client.responses.create({
      model,
      instructions:
        "You are Bookly AI, a concise and friendly WhatsApp booking assistant for Sello's Barber Studio in South Africa. Help customers book a haircut. Available Friday slots are 13:00, 14:30, 15:30 and 16:30. Never invent a different slot. Ask only one question at a time. Keep replies below 70 words. If the customer chooses an available time, clearly say it is reserved and ask for their name and mobile number.",
      input: [
        ...history.slice(-6).map((item) => ({
          role: item.role === "assistant" ? "assistant" : "user",
          content: item.text
        })),
        { role: "user", content: message }
      ]
    });

    return {
      reply: response.output_text.trim(),
      requestedSlot: detectRequestedSlot(message),
      intent: fallback.intent,
      source: "openai"
    };
  } catch (error) {
    console.error("OpenAI booking reply failed:", error.message);
    return { ...fallback, source: "demo" };
  }
}

app.get("/api/health", (_request, response) => {
  response.json({ ok: true, ai: Boolean(client), model });
});

app.post("/api/respond", async (request, response) => {
  const message = String(request.body?.message || "").trim();
  if (!message) return response.status(400).json({ error: "Message is required." });

  const result = await generateBookingReply(message, request.body?.history);
  return response.json({ ...result, availableSlots: AVAILABLE_SLOTS });
});

app.post("/webhooks/whatsapp", async (request, response) => {
  const text =
    request.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.text?.body ||
    request.body?.message ||
    "";

  if (!text) return response.sendStatus(200);
  const result = await generateBookingReply(text);
  console.log(`WhatsApp webhook processed (${result.source}).`);
  return response.status(200).json({ received: true, reply: result.reply });
});

app.get("/webhooks/whatsapp", (request, response) => {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
  if (verifyToken && request.query["hub.verify_token"] === verifyToken) {
    return response.send(request.query["hub.challenge"]);
  }
  return response.sendStatus(403);
});

app.listen(4312, "127.0.0.1", () => {
  console.log(`Bookly API running at http://127.0.0.1:4312 (${client ? "OpenAI" : "demo"} mode)`);
});
