# TonVault — DeFi Yield Aggregator & Strategy Builder for TON

![TON](https://img.shields.io/badge/Chain-TON-0088CC?style=for-the-badge&logo=data:image/svg+xml;base64,...)
![SvelteKit](https://img.shields.io/badge/Built_with-SvelteKit-FF3E00?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

> **TokenTon26 Hackathon — DeFi Track**

## 🌐 Live Demo

**[riven-tonvault.surge.sh](https://riven-tonvault.surge.sh)**

## 📖 Overview

TonVault is a comprehensive DeFi yield aggregation platform for the TON blockchain ecosystem. It brings together all major TON DeFi protocols into a single, powerful dashboard where users can compare yields, build automated strategies, simulate portfolio performance, and assess risk — all without leaving the app.

### The Problem

TON's DeFi ecosystem is growing rapidly with protocols like STON.fi, DeDust.io, Evaa Protocol, Storm Trade, TON Stakers, and Bemo. But users face fragmentation:

- **No unified view** of yield opportunities across protocols
- **No tools** to compare APYs, TVLs, and risk profiles side-by-side
- **No strategy automation** — users manually check and rebalance
- **No backtesting** — users can't test strategies before deploying capital
- **No risk assessment** — impermanent loss and gas costs are opaque

### The Solution

TonVault solves all of these with four integrated modules:

## ✨ Features

### 1. 📊 Yield Dashboard
- **Real-time aggregation** of 15+ pools across 6 TON protocols
- **Sortable/filterable** table with APY, TVL, volume, fees, and risk
- **Protocol overview cards** with TVL distribution charts
- **Pool detail modal** with historical APY, TVL, and volume charts
- **Risk-coded badges** (Low/Medium/High) with score bars

### 2. 🧩 Visual Strategy Builder
- **Drag-and-drop node editor** for building automated DeFi strategies
- **4 node types**: Triggers, Conditions, Actions, Outputs
- **20+ node templates** (time interval, price change, swap, add liquidity, stake, etc.)
- **Visual connection lines** between nodes with SVG rendering
- **4 pre-built strategy templates**:
  - Auto-Compound Yields (Low risk, ~22% APY)
  - Stablecoin Safety Net (Low risk, ~8.6% APY)
  - Cross-Protocol Yield Hunter (Medium risk, ~29% APY)
  - Leveraged Yield Loop (High risk, ~45% APY)
- **Node parameter editor** for customizing each step
- **Save/load** custom strategies

### 3. 🔬 Portfolio Simulator
- **Monte Carlo backtesting** against historical data
- **Strategy vs benchmark** comparison (TON staking as baseline)
- **Key metrics**: Total return, max drawdown, Sharpe ratio, volatility
- **Drawdown analysis chart** showing risk periods
- **Monthly return breakdown** with positive/negative visualization
- **Configurable parameters**: Initial investment ($100-$1M), timeframe (30d-365d)

### 4. 🛡️ Risk Assessment Tools
- **Impermanent Loss Calculator**
  - Input initial and current token prices
  - Real-time IL %, HODL value, LP value, IL cost calculation
  - Interactive IL vs price change curve chart
- **Gas Cost Estimator**
  - Estimates for 9 transaction types (swap, LP, stake, borrow, etc.)
  - Cross-chain comparison (vs Ethereum, Solana, BSC)
- **Protocol Risk Matrix**
  - Risk scores, audit status, TVL, age, known issues for each protocol
  - Visual risk score bars with safety ratings
- **Risk vs Reward Scatter Plot**
  - All pools plotted by risk score vs APY
  - Color-coded by risk level

## 🏗️ Architecture

```
tonvault/
├── src/
│   ├── app.css              # Global styles (dark DeFi theme)
│   ├── app.html             # HTML shell with font loading
│   ├── lib/
│   │   ├── components/
│   │   │   ├── Chart.svelte           # Chart.js wrapper
│   │   │   ├── StatCard.svelte        # Animated stat cards
│   │   │   └── PoolDetailModal.svelte # Pool detail with history charts
│   │   ├── data/
│   │   │   ├── protocols.ts   # Protocol/pool data, history generation
│   │   │   └── strategies.ts  # Strategy templates, node definitions
│   │   └── stores/
│   │       └── app.ts         # Svelte stores, sorting, backtesting
│   └── routes/
│       ├── +layout.svelte     # Nav, footer, global layout
│       ├── +layout.ts         # SPA config
│       ├── +page.svelte       # Dashboard (yield aggregator)
│       ├── strategy/+page.svelte   # Visual strategy builder
│       ├── simulator/+page.svelte  # Portfolio backtester
│       └── risk/+page.svelte       # Risk tools (IL calc, gas, matrix)
├── svelte.config.js           # Static adapter for Surge deployment
├── vite.config.ts
└── package.json
```

## 🔗 Supported TON Protocols

| Protocol | Category | Description |
|----------|----------|-------------|
| **STON.fi** | DEX | Leading AMM with concentrated liquidity |
| **DeDust.io** | DEX | Next-gen AMM with stable swaps & flash loans |
| **Evaa Protocol** | Lending | Decentralized lending & borrowing |
| **Storm Trade** | Derivatives | Perpetual futures with up to 50x leverage |
| **TON Stakers** | Staking | Liquid staking (tsTON) |
| **Bemo** | Staking | Liquid staking (stTON) |

## 🛠️ Tech Stack

- **Framework**: SvelteKit 2 with Svelte 5 (Runes)
- **Charts**: Chart.js 4 with custom styling
- **Styling**: Custom CSS with CSS variables, no framework
- **Fonts**: Outfit (display) + JetBrains Mono (data)
- **Build**: Vite 7, static adapter
- **Deploy**: Surge.sh (static hosting)

## 🎨 Design Philosophy

TonVault uses a **dark financial dashboard** aesthetic with:
- Deep navy/slate backgrounds (#0a0e17)
- Cyan/green accent palette (#00d4aa, #0ea5e9)
- Grain texture overlay for depth
- Staggered fade-up entrance animations
- Glow effects on interactive elements
- JetBrains Mono for all numerical data
- Fully responsive from desktop to mobile

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Development
npm run dev

# Build for production
npm run build

# Deploy
npx surge build riven-tonvault.surge.sh
```

## 📄 License

MIT

---

Built with ⚡ for the **TokenTon26 Hackathon** — DeFi Track
