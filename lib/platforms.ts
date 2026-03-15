export interface PlatformRecommendation {
  name: string;
  reason: string;
  url: string;
  appScheme: string | null;
}

const PLATFORM_URLS: Record<string, { web: string; app: string | null }> = {
  eBay: { web: "https://www.ebay.com/sell", app: "ebay://" },
  Poshmark: { web: "https://poshmark.com/sell", app: "poshmark://" },
  Depop: { web: "https://www.depop.com/sell", app: "depop://" },
  Mercari: { web: "https://www.mercari.com/sell", app: "mercari://" },
  "Facebook Marketplace": { web: "https://www.facebook.com/marketplace/create", app: "fb://marketplace" },
  Swappa: { web: "https://swappa.com/sell", app: null },
  StockX: { web: "https://stockx.com/sell", app: "stockx://" },
  ThredUp: { web: "https://www.thredup.com/cleanout", app: null },
  OfferUp: { web: "https://offerup.com/post", app: "offerup://" },
  Craigslist: { web: "https://post.craigslist.org", app: null },
};

type Category = "clothing" | "shoes" | "electronics" | "bags" | "watches" | "jewelry" | "home" | "gifts" | "accessories" | "other";

const CATEGORY_PLATFORMS: Record<Category, string[]> = {
  shoes: ["Depop", "StockX", "Mercari", "eBay"],
  clothing: ["Poshmark", "Depop", "ThredUp", "Mercari"],
  electronics: ["eBay", "Swappa", "Facebook Marketplace", "Mercari"],
  bags: ["Poshmark", "eBay", "Mercari"],
  watches: ["eBay", "StockX", "Mercari"],
  jewelry: ["eBay", "Poshmark", "Mercari"],
  home: ["Facebook Marketplace", "OfferUp", "Craigslist", "Mercari"],
  gifts: ["Facebook Marketplace", "Mercari", "eBay"],
  accessories: ["Poshmark", "Depop", "Mercari", "eBay"],
  other: ["Facebook Marketplace", "eBay", "Mercari", "OfferUp"],
};

export function getRecommendations(
  category: string,
  suggestedPrice: number
): PlatformRecommendation[] {
  const cat = (category.toLowerCase() as Category) || "other";
  let platforms = CATEGORY_PLATFORMS[cat] || CATEGORY_PLATFORMS.other;

  // Price-based adjustments
  if (suggestedPrice < 20) {
    // Cheap items do better on local marketplaces
    platforms = ["Facebook Marketplace", "OfferUp", ...platforms.filter(p => p !== "Facebook Marketplace" && p !== "OfferUp")];
  } else if (suggestedPrice > 200) {
    // Expensive items do better on specialty platforms
    platforms = platforms.filter(p => !["OfferUp", "Craigslist"].includes(p));
    if (!platforms.includes("eBay")) platforms.push("eBay");
  }

  // Return top 3 with details
  return platforms.slice(0, 3).map((name, index) => ({
    name,
    reason: index === 0
      ? `Best marketplace for ${category} in this price range`
      : `Good alternative for ${category}`,
    url: PLATFORM_URLS[name]?.web || "#",
    appScheme: PLATFORM_URLS[name]?.app || null,
  }));
}
