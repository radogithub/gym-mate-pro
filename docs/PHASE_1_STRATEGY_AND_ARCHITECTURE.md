# GYM MATE PRO — Phase 1: Strategy, Architecture & Zero-Cost Plan

**Tagline:** Your AI Trainer. Your Nutrition Coach. Your Gym Buddy.

---

## 1. Competitor Research Report

| Competitor | Core Strengths | Key Weaknesses / Market Gaps | How GYM MATE PRO Wins |
| :--- | :--- | :--- | :--- |
| **Fitbod** | Smart workout generation, muscle recovery heatmaps, clean dark UI | Expensive subscription (~$13/mo), no nutrition coaching, weak Indian/regional food support | Free core adaptive workout engine + interactive SVG muscle explorer + integrated nutrition |
| **MyFitnessPal** | Massive food database, barcode scanner, macro tracking | Cluttered UI, paywalled macro/barcode features, no workout intelligence | Clean, unified workout + nutrition experience with verified USDA & Indian food data at ₹0 |
| **Hevy** | Great workout logger, clean rest timer, social/PR tracking | Minimal coaching/guidance for beginners, no nutrition, limited anatomical education | Beginner-to-advanced coaching, posture/breathing/mistake cues, + AI Gym Buddy |
| **Strava** | Best-in-class social sharing cards, streaks, challenges | Cardio/outdoor-focused; weak for strength training & gym hypertrophy | Gym-native shareable PR/streak/workout cards + referral & community challenges |
| **Nike Training Club** | High-quality guided workouts, great for beginners | Static video library, no progressive overload tracking or custom macro nutrition | Dynamic progressive overload + personalized TDEE/macro engine + offline-first PWA |

**Identified Market Gap:** No single ₹0, offline-first app unifies **adaptive strength & home/gym programming**, **interactive anatomical muscle visualization**, **verified Indian + international nutrition coaching**, and **Strava-grade social gamification** without aggressive paywalls.

---

## 2. Product Requirements Document (PRD)

### Target Personas
1. **Absolute Beginner / Home User:** Needs simple bodyweight/dumbbell routines, posture/breathing cues, safety warnings, and encouragement.
2. **Gym Beginner / Returning Lifter:** Needs structured splits (Full Body, Upper/Lower), equipment filtering, and progressive overload guidance.
3. **Intermediate / Advanced Lifter:** Needs PPL/Bro/Strength/Hypertrophy periodization, volume tracking, PR detection, and exercise swaps.
4. **Weight Loss / Nutrition-Focused User:** Needs accurate BMR/TDEE, Indian & international meal plans, and protein/calorie tracking.

### Core Modules (9 Primary Sections)
1. **Home Dashboard:** Today's workout, daily fitness score, nutrition/protein progress, workout streak, weekly activity, recovery reminder, Gym Buddy message.
2. **My Workouts:** Personalized plan generator, active workout player (sets, reps, weight, rest timer, swap/skip, PR detection, post-workout summary).
3. **Exercise Library:** Searchable/filterable database with 15-point coaching details (posture, breathing, mistakes, safety, regressions/progressions).
4. **Muscle Explorer:** Interactive front/rear SVG anatomical body highlighting primary/secondary muscles and filtering exercises by muscle.
5. **Nutrition:** BMR/TDEE/macro calculator, Indian & international meal plans, verified food search & logging, custom food/recipe entry, hydration.
6. **Progress:** Weight, measurements, body fat %, strength progression, training volume, PRs, calories/protein trends, weekly/monthly insights.
7. **Challenges:** Daily streaks, weekly/monthly challenges, XP & levels, achievement badges, shareable workout/PR cards, referral rewards.
8. **Gym Buddy:** Deterministic, evidence-based local coaching engine (onboarding welcome, motivation, rest-day advice, missed-workout recovery, Q&A) with future LLM adapter interface.
9. **Profile & Settings:** Full onboarding profile, dark/light theme, metric/imperial units, data export/import (JSON), medical disclaimers, monetization-ready tier preview.

---

## 3. Feature Prioritization Matrix (MoSCoW)

| Priority | Features |
| :--- | :--- |
| **Must Have (MVP)** | Smart Onboarding; 9-section Navigation; Offline-first IndexedDB/LocalStorage persistence; Interactive Front/Rear Muscle Explorer; Rich Exercise Library with SVG/CSS motion demos; Active Workout Player + Rest Timer + PRs; BMR/TDEE + Indian/International Nutrition Logger; Progress Charts; Deterministic Gym Buddy; Streaks, Badges & Shareable Cards; Dark/Light Theme. |
| **Should Have (Phase 2)** | Custom Recipe Builder; Body Measurements & Private Progress Photos (IndexedDB); Weekly/Monthly Insights Report; Referral Code & Unlockable Pro Preview; PWA Install & Offline Service Worker. |
| **Could Have (Future)** | Optional Cloud Sync (Supabase/Firebase free tier); Barcode Scanner; Community Leaderboards; Third-party LLM Gym Buddy API integration. |
| **Won't Have (MVP)** | Paid payment gateways (Stripe/Razorpay), ad networks, copyrighted video hosting, or mandatory cloud login. |

---

## 4. Zero-Cost Technology Architecture

| Layer | Technology | Why Selected | Cost |
| :--- | :--- | :--- | :--- |
| **Framework** | **Next.js (App Router) + React + TypeScript** | Industry-standard, static export (`output: 'export'`) or edge-ready, strong type safety, SEO-friendly. | ₹0 |
| **Styling** | **Tailwind CSS + Lucide Icons** | Rapid mobile-first UI, dark/light theme tokens, zero runtime CSS cost. | ₹0 |
| **Charts** | **Recharts** (or custom lightweight SVG charts) | Open-source MIT, responsive, clean interactive tooltips. | ₹0 |
| **Persistence** | **IndexedDB (via `idb` / wrapper) + LocalStorage** | Offline-first, zero database hosting cost, private user data on-device. | ₹0 |
| **PWA** | **Web App Manifest + Service Worker** | Installable on iOS/Android/Desktop, works offline in the gym. | ₹0 |
| **Hosting** | **Vercel / Cloudflare Pages / GitHub Pages** | Generous free tiers for static/JAMstack apps. | ₹0 |

### Future Scaling & Free-Tier Limits
- **Client-side MVP:** Supports unlimited users at ₹0 backend cost because all compute and storage run on the user's device.
- **Future Cloud Sync:** When optional accounts are added, Supabase Free Tier (500MB DB, 50K MAU) or Cloudflare D1/R2 can be introduced. Beyond free tiers, estimated cost is ~$25/mo (Supabase Pro) + ~$20/mo (Vercel Pro) for commercial scale.

---

## 5. Data-Source & Licensing Verification

1. **RepDB Exercise Dataset (`github.com/RepDB/exercise-dataset`):**
   - **License:** RepDB Free Tier License.
   - **Permitted:** Free for personal and commercial use inside apps.
   - **Requirements:** Visible attribution (*"Exercise data by RepDB (repdb.co)"*). Cannot republish raw dataset/API or use images for AI training.
2. **USDA FoodData Central (`fdc.nal.usda.gov`):**
   - **License:** Public Domain (CC0 1.0 Universal).
   - **Permitted:** Free commercial use without permission. Attribution requested.
   - **Implementation:** Curated verified subset of USDA + verified Indian nutritional values (IFCT/NIN & USDA references) bundled locally for offline speed, clearly labeled as verified vs. user-estimated.
3. **Scientific Guidelines:**
   - ACSM, WHO Physical Activity Guidelines, CDC, NIH.

---

## 6. UI/UX Design Direction

- **Inspiration:** Apple Fitness (rings/scores), Fitbod (dark-mode workout clarity), Strava (shareable cards), Whoop (recovery cues).
- **Color Palette:**
  - **Dark Mode (Default):** Deep Charcoal (`#0B0F17`), Elevated Slate (`#141B29`), Electric Blue (`#3B82F6`), Energetic Lime (`#84CC16` / `#A3E635`), Crisp White (`#F8FAFC`).
  - **Light Mode:** Clean Off-White (`#F8FAFC`), Pure White Cards (`#FFFFFF`), Electric Blue (`#2563EB`), Energetic Lime (`#65A30D`), Charcoal Text (`#0F172A`).
- **Layout:** Mobile-first bottom navigation bar (with "More" drawer or 5 primary tabs + quick access to all 9 sections) and responsive desktop sidebar.

---

## 7. Development Roadmap

- **Phase 1:** Strategy, PRD, Architecture, Licensing Verification *(Completed)*
- **Phase 2:** Project Scaffolding (Next.js + TypeScript + Tailwind CSS), Design System, Theme Toggle, Navigation Shell, Onboarding Flow.
- **Phase 3:** Core Engines — Exercise Library + Interactive SVG Muscle Explorer, AI Workout Generator + Active Workout Player, Nutrition Engine + Food Logger, Progress Analytics.
- **Phase 4:** Engagement — Deterministic Gym Buddy, Challenges, Badges, Streaks, Shareable Workout/PR Cards, Referral System.
- **Phase 5:** QA & Verification — Build verification, TypeScript checks, functional & responsive testing, defect log.
- **Phase 6:** Launch Prep — PWA manifest, Privacy Policy, Terms of Service, Medical Disclaimer, Development Log.

---

## 8. Risk & Cost Assessment

| Risk | Mitigation |
| :--- | :--- |
| **Accidental paid API/DB dependency** | 100% client-side IndexedDB/LocalStorage + bundled verified datasets; zero external paid APIs. |
| **Medical/Safety liability** | Mandatory onboarding injury/condition screening, prominent medical disclaimers, no spot-reduction/extreme-deficit claims, regression options. |
| **Data loss on browser clear** | Built-in JSON Export / Import backup in Profile & Settings. |
| **Total MVP Cost** | **₹0** (Development: ₹0, Hosting: ₹0, Running Cost: ₹0). |
