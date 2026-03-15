const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));

const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY || "";

app.post("/api/scan", async (req, res) => {
  try {
    const { image_base64, system_prompt, user_prompt } = req.body;
    if (!ANTHROPIC_API_KEY) {
      return res.status(500).json({ error: "No API key configured" });
    }

    console.log("[Proxy] Calling Anthropic API...");
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: system_prompt,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: "image/jpeg",
                  data: image_base64,
                },
              },
              {
                type: "text",
                text: user_prompt || "Analyze this item for resale.",
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("[Proxy] Anthropic error:", response.status, errText.substring(0, 300));
      return res.status(response.status).json({ error: errText.substring(0, 300) });
    }

    const data = await response.json();
    console.log("[Proxy] Success!");
    res.json(data);
  } catch (err) {
    console.error("[Proxy] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3456;
app.listen(PORT, () => {
  console.log(`[Proxy] AI proxy server running on http://localhost:${PORT}`);
  console.log(`[Proxy] API key: ${ANTHROPIC_API_KEY ? ANTHROPIC_API_KEY.substring(0, 12) + "..." : "MISSING"}`);
});
