# Project Rules & Architecture (AGENTS.md)

## Core Vision
- We are building a 100% free, zero-server-cost online utility platform (inspired by 123apps.com and ilovepdf.com).
- **Zero Friction First:** All tools must work immediately with ZERO login required.
- **Optional 1-Click Auth:** Support optional one-click Google Sign-In (Firebase Auth) in the navbar to unlock "Favorite Tools", "Recent History", and "Saved Presets".

## Tech Stack & Quality Standards
- Framework: React + Vite + TypeScript + Tailwind CSS + Lucide Icons.
- Client-Side Processing ONLY (files never leave the user's browser; show a privacy badge: "100% Private — Processed locally in your browser").
- Libraries: `pdf-lib` and `pdfjs-dist` for PDFs; HTML5 Canvas / `browser-image-compression` for Images.
- Output quality must be lossless or user-configurable (e.g., quality slider, DPI/format selector) with instant file size comparison (Before vs. After) and one-click download.

## UI / UX Design System (Sleek Glassmorphism)
- Background: Deep midnight obsidian (`#07090E`) with subtle animated ambient mesh gradients (electric cyan `#06B6D4`, indigo `#6366F1`, and violet `#8B5CF6`).
- Surfaces: Frosted glass cards (`bg-white/[0.04] backdrop-blur-xl border border-white/10 shadow-2xl`) with smooth hover glow borders.
- Layout: Clean top navbar (Logo, Search/Filter bar, Category pills, 1-Click Google Login button), Hero section with instant tool search, Bento-grid tool cards, and an interactive Drag-and-Drop Tool Workspace modal/view.
- Ad-Readiness: Leave clean, non-intrusive placeholder containers (`<AdSlot position="workspace-bottom" />`) cleanly separated from buttons so Google AdSense can be dropped in later without breaking layout or causing accidental clicks.