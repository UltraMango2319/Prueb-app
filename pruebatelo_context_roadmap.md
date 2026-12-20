# Pruébatelo — Project Context & Agent Guide

## 1. Project Overview
**Pruébatelo** is an AI-powered virtual try-on and outfit styling application. The project is currently transitioning across two fronts:
1. **Immediate Focus (Web/Legacy):** Deploying the existing version of the app via **GitHub** and **Vercel** so it runs smoothly in a web browser.
2. **Future Roadmap (Mobile/Scale):** Launching the **Flutter/Android** beta on the Google Play Store with a credit-based subscription model, AI outfit styling, and cloud storage.

## 2. Core Tech Stack & Architecture
* **Frontend (Current Web):** Existing web version deployed via Vercel (connected to GitHub).
* **Frontend (Mobile Roadmap):** Flutter (targeting Android / Google Play Store).
* **Backend & Storage:** Supabase (Auth, Database, Storage buckets for user photos/outfits, and AI outfit stylist logic).
* **Billing & Subscriptions:** RevenueCat (for Google Play/mobile in-app purchases) or Stripe (for web subscriptions).
* **AI Image Generation APIs:** Gemini 2.5 Flash or Flux (for virtual try-on generation and image editing).

## 3. Monetization & Product Model
* **Pricing Tier:** $10/month credit-based plan.
* **Core Features:**
  * Virtual try-on image generation (consumes user credits).
  * AI outfit stylist recommendations stored and managed via Supabase.
  * User wardrobe / saved looks management.

## 4. Immediate Priorities for the AI Agent
When assisting with this repository, prioritize the following tasks in order:
1. **Vercel Deployment & Web Build:** Inspect the repository structure, resolve build/environment variable issues, and ensure the old version builds and runs cleanly on Vercel.
2. **Environment Configuration:** Verify `.env` setups for Supabase, Stripe/RevenueCat, and image generation API keys.
3. **Codebase Alignment:** Keep any new web fixes clean and modular so API integrations (Supabase, Flux/Gemini 2.5 Flash) can be reused or mirrored in the Flutter/Android app.

## 5. Agent Working Guidelines
* Always check `package.json`, `vercel.json`, or Flutter `pubspec.yaml` (if present) before suggesting dependency changes.
* Never hardcode API keys; always reference environment variables.
* Provide concise, actionable terminal commands for Git/Vercel/Supabase workflows.