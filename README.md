# Lumina Studio — AI Vision Board Maker

An interactive, Pinterest-inspired digital **AI Vision Board Maker** built with React, TypeScript, Tailwind CSS, Express, and SQLite (`node:sqlite`).

## Features

- **Aesthetic Landing Page & Live Collage Preview**: Soft pastel palette (cream, beige, blush pink, lavender), editorial serif + clean sans + handwritten typography, and light/dark themes.
- **User Accounts & Cloud Persistence**: Sign up, sign in, or launch with 1-click Demo Studio access (`demo@luminastudio.app` / `lumina2027`). All boards and goals persist in SQLite (`data/lumina.db`).
- **8 Pre-Designed Templates**: Dream Life Vision Board, That Girl Aesthetic, Luxury Lifestyle, Entrepreneur & CEO, Fitness & Wellness, Travel Dreams, Manifestation Board, and Minimalist Vision Board.
- **Drag-and-Drop Vision Board Editor**:
  - Upload your own photos (drag-and-drop or file picker) or paste URLs.
  - Search curated aesthetic imagery across all 10 life categories.
  - Add headings, motivational quotes, affirmations, goal cards with checkboxes, and decorative stickers (washi tape, wax seals, sparkles, botanicals, 11:11 stamps).
  - Move, resize, rotate, reorder layers, lock, duplicate, undo/redo, customize fonts/frames (Polaroid, Glass, Taped, Editorial, Soft Card), and auto-arrange into Scrapbook, Bento, or Grid collages.
  - Customize background pastel colors and patterns (Dots, Grid, Linen, Aurora, Terrazzo, Stripes).
- **AI Vision Co-Pilot**:
  - Generate personalized affirmations, motivational quotes, and suggested goals.
  - Recommend matching imagery and create full vision board themes from a dream description.
  - Turn vague dreams into actionable SMART milestones and step-by-step plans.
  - Optionally connects to Google Gemini (`GEMINI_API_KEY`) with seamless built-in local synthesis fallback.
- **Goal Tracker & Daily Inspiration**: Daily affirmation & quote generator, monthly/yearly vision boards, progress bars, and filterable goal checklist across all 10 categories.
- **Export & Share**: Download high-resolution PNG, JPG, print-ready PDF, smart-framed Desktop (`1920×1080`) and Phone (`1080×1920`) wallpapers, or share via a public remixable link.

## Running Locally

```bash
npm install
npm run dev       # Starts API server (port 3001) + Vite client (port 5173)
```

For production:

```bash
npm run build
npm start         # Serves built app + API on http://localhost:3001
```
