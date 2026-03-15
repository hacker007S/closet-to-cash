<p align="center">
  <img src="https://img.shields.io/badge/React_Native-Expo_SDK_55-blue?style=for-the-badge&logo=expo&logoColor=white" />
  <img src="https://img.shields.io/badge/AI-Claude_Vision-blueviolet?style=for-the-badge&logo=anthropic&logoColor=white" />
  <img src="https://img.shields.io/badge/Backend-Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Styling-NativeWind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" />
</p>

<h1 align="center">Closet to Cash</h1>

<p align="center">
  <strong>AI-powered resale scanner that identifies items, estimates market value, and recommends the best platform to sell.</strong>
</p>

<p align="center">
  Scan &rarr; Price &rarr; List &rarr; Sell
</p>

---

## Overview

**Closet to Cash** is a cross-platform mobile app built with React Native and Expo that turns your phone into an intelligent resale assistant. Point your camera at any item — clothing, electronics, accessories, shoes — and get instant AI-powered identification, condition grading, market pricing, and a recommended selling platform.

### Key Features

- **AI Item Scanner** — Claude Vision API identifies items, brands, and condition from photos in seconds
- **Real-Time Market Pricing** — Get low/high/suggested price estimates based on current resale market data
- **Platform Matching** — Smart recommendations across 10+ marketplaces (eBay, Poshmark, Mercari, Depop, StockX, and more)
- **Sell / Keep / Donate Advisor** — AI-powered recommendation with reasoning based on item value and demand
- **Auto Listing Generator** — One-tap marketplace-optimized titles, descriptions, and tags
- **Full Inventory CRUD** — Add, edit, delete, and track items with category filtering and search
- **Mark as Sold Tracking** — Track what you've sold and total earnings
- **Manual Item Entry** — Add items by hand with photo upload for items you don't want to scan
- **Cross-Platform** — Runs on iOS, Android, and Web from a single codebase

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | React Native + Expo SDK 55 |
| **Navigation** | Expo Router (file-based) |
| **Styling** | NativeWind v4 (Tailwind CSS) |
| **Backend** | Supabase (Auth + Postgres + Storage) |
| **AI Vision** | Anthropic Claude API |
| **Language** | TypeScript (strict) |
| **State** | React Hooks + Supabase Realtime |

---

## Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **Expo CLI** (`npx expo`)
- **Supabase** account ([supabase.com](https://supabase.com) — free tier works)
- **Anthropic API key** ([console.anthropic.com](https://console.anthropic.com))

### 1. Clone & Install

```bash
git clone https://github.com/hacker007S/closet-to-cash.git
cd closet-to-cash
npm install
```

### 2. Configure Environment

Create `.env.local` in the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_ANTHROPIC_API_KEY=your_anthropic_api_key
```

### 3. Database Setup

In your Supabase dashboard, create these tables:

- **`profiles`** — User profiles with `id`, `email`, `full_name`, `avatar_url`, `scan_count`
- **`items`** — Scanned inventory with columns for pricing, condition, AI analysis, listing data, and status tracking

Enable **Row Level Security (RLS)** on both tables so each user can only access their own data.

### 4. Run the App

Start the AI proxy server (routes browser requests to Anthropic API):

```bash
node proxy-server.js
```

In a separate terminal:

```bash
# Web
npx expo start --web

# iOS / Android
npx expo start
# Press 'i' for iOS Simulator or 'a' for Android Emulator
```

---

## Project Architecture

```
closet-to-cash/
├── app/                        # Expo Router — file-based screens
│   ├── (auth)/                 #   Login & signup flows
│   ├── (tabs)/                 #   Tab bar: Home, Scan, Inventory, Profile
│   ├── add/                    #   Manual item creation
│   ├── edit/                   #   Edit existing items
│   ├── listing/                #   Platform listing generator
│   └── results/                #   AI scan results & item detail
├── components/ui/              # Reusable UI: Button, Card, Badge, StatCard
├── hooks/                      # useAuth, useCamera, useItems
├── lib/                        # Core: AI scanner, Supabase client, utilities
│   ├── ai.ts                   #   3-tier scanning (Edge Fn → Proxy → Demo)
│   ├── supabase.ts             #   Platform-aware Supabase client
│   ├── platforms.ts            #   10+ marketplace configs & recommendations
│   └── scanStore.ts            #   In-memory store for scan data passing
├── proxy-server.js             # Express proxy for Anthropic API (dev)
└── supabase/functions/         # Edge Functions (production deployment)
```

---

## How It Works

1. **Scan** — Open the camera tab. Point at any item or pick a photo from your gallery.
2. **AI Analysis** — Claude Vision identifies the item, detects the brand, grades the condition, and estimates resale value based on current market data.
3. **Get Advice** — Receive a sell/keep/donate recommendation with specific reasoning.
4. **Generate Listing** — Auto-create a marketplace-optimized title, description, and tags. Open directly in the recommended platform.
5. **Track Inventory** — All scanned items are saved. Filter by category, edit details, mark as sold, and track your total earnings.

---

## Supported Marketplaces

| Platform | Best For |
|----------|---------|
| **eBay** | Electronics, collectibles, branded items |
| **Poshmark** | Designer clothing, luxury accessories |
| **Depop** | Vintage, streetwear, trendy fashion |
| **Mercari** | General resale, household items |
| **Facebook Marketplace** | Local pickup, bulky items, furniture |
| **StockX** | Sneakers, streetwear, trading cards |
| **ThredUp** | Everyday women's clothing |
| **Swappa** | Phones, laptops, tech devices |
| **OfferUp** | Local deals, furniture, appliances |
| **Craigslist** | Free listings, local sales |

---

## Roadmap

- [ ] Push notifications for price drops and selling reminders
- [ ] Barcode / UPC scanning for instant product lookup
- [ ] Price history charts with market trend data
- [ ] Bulk scanning mode for multiple items
- [ ] Social sharing of listings
- [ ] Dark mode support
- [ ] Multi-language support

---

## Contributing

Contributions are welcome! Please open an issue first to discuss what you'd like to change.

1. Fork the repo
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Author

Built by **[Zahoor Khan](https://github.com/hacker007S)** — turning closets into cash, one scan at a time.
