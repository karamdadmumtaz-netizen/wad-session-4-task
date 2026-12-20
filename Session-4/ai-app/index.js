import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

const app = express();
const PORT = process.env.PORT || 3000;
const APP_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_SYSTEM_PROMPT = "You are a thoughtful, friendly AI assistant. Give clear, useful answers and use markdown when it helps.";
const MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.5-pro"];

app.set("view engine", "ejs");
app.set("views", path.join(APP_DIR, "views"));
app.use(express.static(path.join(APP_DIR, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const chatSchema = new mongoose.Schema({
  user_prompt: { type: String, required: true, trim: true },
  ai_response: { type: String, trim: true },
  system_prompt: { type: String, trim: true },
  model: { type: String, trim: true },
}, { timestamps: true });

const Chat = mongoose.model("chat", chatSchema);
let mongoConnection;

async function connectToMongo() {
  if (!process.env.MONGO_URI) {
    throw new Error("Add MONGO_URI in the Vercel project environment variables.");
  }

  if (mongoose.connection.readyState === 1) return;
  if (!mongoConnection) {
    mongoConnection = mongoose.connect(process.env.MONGO_URI).catch((error) => {
      mongoConnection = undefined;
      throw error;
    });
  }
  await mongoConnection;
}

app.get("/", async (req, res) => {
  try {
    await connectToMongo();
    const chats = await Chat.find().sort({ createdAt: 1 }).lean();
    res.render("home", {
      chats,
      models: MODELS,
      defaultSystemPrompt: DEFAULT_SYSTEM_PROMPT,
      error: req.query.error || "",
    });
  } catch (error) {
    console.error("Could not load chat history:", error);
    const message = process.env.MONGO_URI
      ? "Could not connect to MongoDB. Check the MONGO_URI credentials and network access."
      : "Add MONGO_URI in the Vercel project environment variables to enable conversation memory.";
    res.render("home", {
      chats: [],
      models: MODELS,
      defaultSystemPrompt: DEFAULT_SYSTEM_PROMPT,
      error: message,
    });
  }
});

app.post("/new", async (req, res) => {
  const prompt = String(req.body.prompt || "").trim();
  const systemPrompt = String(req.body.systemPrompt || DEFAULT_SYSTEM_PROMPT).trim().slice(0, 4000);
  const model = MODELS.includes(req.body.model) ? req.body.model : MODELS[0];

  if (!prompt) return res.redirect("/?error=Write+a+message+first");
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return res.redirect("/?error=Add+GOOGLE_GENERATIVE_AI_API_KEY+in+the+Vercel+project+environment+variables+to+start+chatting");
  }

  try {
    await connectToMongo();
    const history = await Chat.find().sort({ createdAt: 1 }).lean();
    const messages = history.flatMap((chat) => [
      { role: "user", content: chat.user_prompt },
      { role: "assistant", content: chat.ai_response || "" },
    ]);
    messages.push({ role: "user", content: prompt });

    const { text } = await generateText({
      model: google(model),
      system: systemPrompt,
      messages,
    });

    await Chat.create({
      user_prompt: prompt,
      ai_response: text,
      system_prompt: systemPrompt,
      model,
    });
    res.redirect("/#latest");
  } catch (error) {
    console.error("Could not generate a reply:", error);
    res.redirect("/?error=The+reply+could+not+be+generated.+Check+your+API+key+and+model+access");
  }
});

app.post("/clear", async (_req, res) => {
  try {
    await connectToMongo();
    await Chat.deleteMany({});
    res.redirect("/");
  } catch (error) {
    console.error("Could not clear chat history:", error);
    res.redirect("/?error=Could+not+clear+chat+history");
  }
});

async function start() {
  try {
    await connectToMongo();
    console.log("Connected to MongoDB.");
    app.listen(PORT, () => console.log(`Chat app is running at http://localhost:${PORT}`));
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    process.exitCode = 1;
  }
}

if (process.env.VERCEL !== "1") start();

export default app;
