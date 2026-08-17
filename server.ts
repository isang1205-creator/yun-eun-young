import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper for lazy Gemini SDK
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return null;
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API endpoint: Generate warm praise / encouragement
  app.post("/api/gemini/generate-praise", async (req, res) => {
    try {
      const { topic, sender, mood } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        // Fallback default warm praises if key is not configured
        const fallbacks = [
          "오늘 하루도 정말 애썼어요. 작은 걸음 하나하나가 모두 당신의 빛나는 성장을 만들고 있어요.",
          "남들은 모를 수 있어도, 당신이 얼마나 최선을 다했는지 스스로는 알고 있잖아요. 정말 자랑스러워요.",
          "쉬어가는 것도 용기예요. 오늘 하루 버텨낸 당신에게 따뜻한 포옹을 보냅니다.",
          "있는 그대로의 당신만으로도 이미 충분히 소중하고 빛나는 사람입니다.",
          "힘든 순간에도 묵묵히 나아간 당신, 오늘 밤은 편안하게 푹 쉬어요."
        ];
        const randomPraise = fallbacks[Math.floor(Math.random() * fallbacks.length)];
        return res.json({
          praise: randomPraise,
          sender: sender || "마음 우체부",
          color: "gold"
        });
      }

      const prompt = `사용자가 칭찬 저금통에 넣을 따뜻하고 진심 어린 칭찬/위로 메시지를 1개 작성해주세요.
상황/내용: ${topic || "오늘 하루 열심히 살아온 나에게"}
작성자/출처: ${sender || "스스로"}
현재 기분/감정: ${mood || "피곤함 또는 위로가 필요함"}

조건:
1. 한국어로 작성하며, 마음 깊이 위로가 되고 자존감을 높여주는 따뜻한 문장으로 2~3문장 (약 50~120자 내외).
2. 너무 뻔하거나 딱딱한 문장이 아닌, 가슴에 와닿는 다정한 어조 (해요체).
3. JSON 형식으로 반환: { "praise": "칭찬 내용", "category": "self" | "work" | "growth" | "daily", "color": "gold" | "pink" | "blue" | "lavender" | "mint" }`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: "당신은 지치고 힘든 사람들의 마음을 따뜻하게 안아주고 칭찬해주는 '칭찬 저금통 마음 요정'입니다.",
        },
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);
      return res.json({
        praise: parsed.praise || "오늘 하루도 진심으로 수고 많았어요.",
        category: parsed.category || "daily",
        color: parsed.color || "gold"
      });
    } catch (err: any) {
      console.error("Gemini API error:", err);
      return res.status(500).json({
        error: "칭찬 생성 중 오류가 발생했습니다.",
        fallback: "오늘도 충분히 잘 해냈어요. 내일은 더 따뜻한 하루가 될 거예요."
      });
    }
  });

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", app: "칭찬 저금통" });
  });

  // Vite middleware in dev or static files in prod
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`칭찬 저금통 Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
