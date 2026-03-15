const express = require("express");
const cors = require("cors");
const sharp = require("sharp");

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));

const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY || "";

app.post("/api/scan", async (req, res) => {
  try {
    let { image_base64, system_prompt, user_prompt } = req.body;
    if (!ANTHROPIC_API_KEY) {
      return res.status(500).json({ error: "No API key configured" });
    }

    // Resize image to reduce payload size
    try {
      const inputBuf = Buffer.from(image_base64, "base64");
      const resized = await sharp(inputBuf)
        .resize(1024, 1024, { fit: "inside" })
        .jpeg({ quality: 70 })
        .toBuffer();
      image_base64 = resized.toString("base64");
      console.log(`[Proxy] Image resized: ${inputBuf.length} -> ${resized.length} bytes`);
    } catch (e) {
      console.log("[Proxy] Image resize skipped:", e.message);
    }

    console.log(`[Proxy] Calling Anthropic API (image: ${Math.round(image_base64.length / 1024)}KB)...`);

    const body = JSON.stringify({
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
    });

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body,
    });

    const responseText = await response.text();
    console.log(`[Proxy] Response status: ${response.status}`);

    if (!response.ok) {
      console.error("[Proxy] API error:", responseText.substring(0, 500));
      return res.status(response.status).json({ error: responseText.substring(0, 500) });
    }

    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      console.error("[Proxy] Failed to parse response:", responseText.substring(0, 200));
      return res.status(500).json({ error: "Invalid JSON response from API" });
    }

    console.log("[Proxy] Success! Content:", data.content?.[0]?.text?.substring(0, 100));
    res.json(data);
  } catch (err) {
    console.error("[Proxy] Error:", err.message, err.stack?.substring(0, 200));
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3456;
app.listen(PORT, () => {
  console.log(`[Proxy] AI proxy server running on http://localhost:${PORT}`);
  console.log(`[Proxy] API key: ${ANTHROPIC_API_KEY ? ANTHROPIC_API_KEY.substring(0, 12) + "..." : "MISSING"}`);
});
