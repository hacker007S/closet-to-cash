import { supabase } from "./supabase";

export interface AIScanResult {
  item_name: string;
  brand: string;
  category: string;
  condition: string;
  condition_notes: string;
  price_estimate: {
    low: number;
    high: number;
    suggested: number;
  };
  recommendation: "sell" | "keep" | "donate";
  recommendation_reason: string;
  listing: {
    title: string;
    description: string;
    tags: string[];
    category_path: string;
  };
  best_platform: string;
  platform_reason: string;
}
const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY || "";
console.log("[AI] API key loaded:", ANTHROPIC_API_KEY ? `${ANTHROPIC_API_KEY.substring(0, 12)}...` : "MISSING");

const SYSTEM_PROMPT = `You are an expert item appraiser and resale specialist. Analyze the image and provide a detailed resale assessment. Be specific about what you see — identify the actual item, brand markings, condition details, and give realistic price estimates based on current market values.

Respond with ONLY valid JSON (no markdown, no code blocks):
{
  "item_name": "specific item name",
  "brand": "brand name or Unbranded",
  "category": "Clothing|Shoes|Electronics|Bags|Watches|Jewelry|Home|Accessories|Other",
  "condition": "New|Like New|Good|Fair|Poor",
  "condition_notes": "specific condition observations",
  "price_estimate": { "low": 0, "high": 0, "suggested": 0 },
  "recommendation": "sell|keep|donate",
  "recommendation_reason": "specific reason based on item value and demand",
  "listing": {
    "title": "compelling marketplace listing title",
    "description": "detailed listing description highlighting key features",
    "tags": ["relevant", "search", "tags"],
    "category_path": "Category > Subcategory"
  },
  "best_platform": "eBay|Poshmark|Mercari|Facebook Marketplace|Depop",
  "platform_reason": "why this platform is best for this specific item"
}`;
export async function scanItem(imageBase64: string): Promise<AIScanResult> {
  // 1. Try Supabase Edge Function first (production)
  try {
    const { data, error } = await supabase.functions.invoke("scan-item", {
      body: { image_base64: imageBase64 },
    });
    if (!error && data?.item_name && data?.price_estimate) {
      return data as AIScanResult;
    }
  } catch {
    // Edge function not deployed, try direct API
  }

  // 2. Try local proxy server → Anthropic API (development)
  try {
    console.log("[AI] Attempting proxy API call...");
    return await callViaProxy(imageBase64);
  } catch (err: any) {
    console.error("[AI] Proxy API call failed:", err?.message || err);
  }

  // 3. Fallback to demo mode
  console.warn("[AI] No AI available, using demo results");
  return getDemoResult();
}

async function callViaProxy(imageBase64: string): Promise<AIScanResult> {
  const response = await fetch("http://localhost:3456/api/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      image_base64: imageBase64,
      system_prompt: SYSTEM_PROMPT,
      user_prompt: "Analyze this item for resale. What is it exactly, what condition, and how much could it sell for?",
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(`Proxy error: ${response.status} ${errData.error || ""}`);
  }

  const aiResponse = await response.json();
  const content = aiResponse.content?.[0]?.text || "";

  // Parse JSON — handle possible markdown code blocks
  let jsonStr = content;
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) jsonStr = jsonMatch[1];
  jsonStr = jsonStr.trim();

  const result = JSON.parse(jsonStr);

  if (!result.item_name || !result.price_estimate) {
    throw new Error("Invalid AI response structure");
  }

  return result as AIScanResult;
}

export async function enhancePhoto(imageUrl: string): Promise<string | null> {
  try {
    const { data, error } = await supabase.functions.invoke("enhance-photo", {
      body: { image_url: imageUrl },
    });
    if (error || !data?.enhanced_image_url) return null;
    return data.enhanced_image_url;
  } catch {
    return null;
  }
}
// Demo results when no AI API is available
function getDemoResult(): AIScanResult {
  const items: AIScanResult[] = [
    {
      item_name: "Vintage Denim Jacket",
      brand: "Levi's",
      category: "Clothing",
      condition: "Good",
      condition_notes: "Minor fading, adds vintage character",
      price_estimate: { low: 45, high: 85, suggested: 65 },
      recommendation: "sell",
      recommendation_reason: "Vintage Levi's denim jackets have strong resale demand.",
      listing: {
        title: "Vintage Levi's Denim Jacket - Classic Trucker Style",
        description: "Authentic vintage Levi's denim jacket in great condition with natural fading.",
        tags: ["vintage", "levis", "denim", "jacket", "trucker"],
        category_path: "Clothing > Outerwear > Jackets",
      },
      best_platform: "eBay",
      platform_reason: "eBay has the largest market for vintage denim.",
    },
    {
      item_name: "Wireless Bluetooth Headphones",
      brand: "Sony",
      category: "Electronics",
      condition: "Like New",
      condition_notes: "Minimal wear, fully functional",
      price_estimate: { low: 80, high: 150, suggested: 120 },
      recommendation: "sell",      recommendation_reason: "Electronics retain good resale value when in great condition.",
      listing: {
        title: "Sony Wireless Bluetooth Headphones - Like New",
        description: "Premium Sony wireless headphones in excellent condition with noise cancellation.",
        tags: ["sony", "headphones", "wireless", "bluetooth", "electronics"],
        category_path: "Electronics > Audio > Headphones",
      },
      best_platform: "Facebook Marketplace",
      platform_reason: "Local sales avoid shipping fees for electronics.",
    },
    {
      item_name: "Canvas Tote Bag",
      brand: "Unbranded",
      category: "Bags",
      condition: "Good",
      condition_notes: "Light wear on handles",
      price_estimate: { low: 10, high: 25, suggested: 15 },
      recommendation: "donate",
      recommendation_reason: "Low resale value — better to donate for a tax deduction.",
      listing: {
        title: "Canvas Tote Bag - Everyday Carry",
        description: "Sturdy canvas tote bag, great for daily use.",
        tags: ["tote", "canvas", "bag", "everyday"],
        category_path: "Bags > Tote Bags",
      },
      best_platform: "Facebook Marketplace",
      platform_reason: "Best for low-value items with local pickup.",
    },
  ];
  return items[Math.floor(Math.random() * items.length)];
}