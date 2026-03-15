import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");

const SYSTEM_PROMPT = `You are an expert item appraiser and resale specialist. Analyze the image and provide a detailed resale assessment.

Respond with ONLY valid JSON in this exact format:
{
  "item_name": "specific item name",
  "brand": "brand name or Unbranded",
  "category": "Clothing|Shoes|Electronics|Bags|Watches|Jewelry|Home|Accessories|Other",
  "condition": "New|Like New|Good|Fair|Poor",
  "condition_notes": "brief condition notes",
  "price_estimate": { "low": 0, "high": 0, "suggested": 0 },
  "recommendation": "sell|keep|donate",
  "recommendation_reason": "why this recommendation",
  "listing": {
    "title": "marketplace listing title",
    "description": "compelling listing description",
    "tags": ["tag1", "tag2"],
    "category_path": "Category > Subcategory"
  },
  "best_platform": "eBay|Poshmark|Mercari|Facebook Marketplace|Depop",
  "platform_reason": "why this platform"
}`;
Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    if (!ANTHROPIC_API_KEY || ANTHROPIC_API_KEY === "your_anthropic_key") {
      return new Response(
        JSON.stringify({ error: "Anthropic API key not configured" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const { image_base64 } = await req.json();
    if (!image_base64) {
      return new Response(
        JSON.stringify({ error: "No image provided" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
    // Call Claude API with vision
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
                text: "Analyze this item for resale. What is it, what brand, condition, and how much could it sell for? Respond with JSON only.",
              },
            ],
          },
        ],
        system: SYSTEM_PROMPT,
      }),
    });
    if (!response.ok) {
      const errText = await response.text();
      console.error("Anthropic API error:", errText);
      return new Response(
        JSON.stringify({ error: "AI analysis failed" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const aiResponse = await response.json();
    const content = aiResponse.content?.[0]?.text || "";

    // Parse JSON from response (handle markdown code blocks)
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) jsonStr = jsonMatch[1];
    jsonStr = jsonStr.trim();

    const result = JSON.parse(jsonStr);

    return new Response(JSON.stringify(result), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("Scan error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Scan failed" }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
});