# Closet to Cash

Turn your closet into cash. Scan items with your phone camera, get AI-powered identification and pricing, and find the best platform to sell.

## Features

- **AI-Powered Scanning** — Point your camera at any item and get instant identification, brand detection, condition assessment, and market pricing powered by Claude Vision AI
- **Smart Platform Recommendations** — Get matched to the best selling platform (eBay, Poshmark, Mercari, Depop, Facebook Marketplace, and more) based on item type and price
- **Full Inventory Management** — Add, edit, delete, and track all your scanned items with category filtering and search
- **Listing Generator** — Auto-generated marketplace listing titles, descriptions, and tags optimized for each platform
- **Sell/Keep/Donate Advice** — AI recommendation on whether an item is worth selling, keeping, or donating based on market demand and value

## Tech Stack

- **React Native** with Expo SDK 55 (iOS, Android, Web)
- **Expo Router** — File-based navigation
- **NativeWind v4** — Tailwind CSS for React Native
- **Supabase** — Auth, Postgres database, file storage
- **Claude Vision API** — AI item recognition and pricing
- **TypeScript** throughout

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npx expo`)
- Supabase account (free tier works)
- Anthropic API key

### Installation

```bash
git clone https://github.com/hacker007S/closet-to-cash.git
cd closet-to-cash
npm install
```

### Environment Setup

Create a `.env.local` file in the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_ANTHROPIC_API_KEY=your_anthropic_api_key
```

### Database Setup

Create the following tables in your Supabase project:

- `profiles` — User profiles (auto-created on signup)
- `items` — Scanned item inventory with pricing, condition, and AI analysis data

Enable Row Level Security (RLS) on both tables so users can only access their own data.

### Running the App

Start the AI proxy server (handles browser CORS for Anthropic API):

```bash
node proxy-server.js
```

In a separate terminal, start the Expo dev server:

```bash
npx expo start --web
```

Or for mobile:

```bash
npx expo start
# Press 'i' for iOS simulator, 'a' for Android emulator
```

## Project Structure

```
closet-to-cash/
├── app/                    # Expo Router screens
│   ├── (auth)/             # Login & signup screens
│   ├── (tabs)/             # Tab navigation (Home, Scan, Inventory, Profile)
│   ├── add/                # Manual item creation
│   ├── edit/               # Edit item details
│   ├── listing/            # Platform listing generator
│   └── results/            # Scan results & item detail
├── components/ui/          # Reusable UI components (Button, Card, Badge, StatCard)
├── hooks/                  # Custom hooks (useAuth, useCamera, useItems)
├── lib/                    # Core logic (AI scanning, Supabase client, utilities)
└── proxy-server.js         # Local API proxy for development
```

## How It Works

1. **Scan** — Open the scanner tab and point your camera at an item (or pick from gallery)
2. **Analyze** — The AI identifies the item, brand, condition, and estimates resale value
3. **Decide** — Get a sell/keep/donate recommendation with reasoning
4. **List** — Generate optimized marketplace listings with one tap
5. **Track** — Manage your full inventory, mark items as sold, track earnings

## Supported Platforms

eBay, Poshmark, Depop, Mercari, Facebook Marketplace, Swappa, StockX, ThredUp, OfferUp, Craigslist

## License

MIT

## Author

Built by [hacker007S](https://github.com/hacker007S)
