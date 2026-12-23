# HisabKitab & Zaraat Munshi — Antigravity Project Rules

Follow these rules strictly across every phase, component, and API route in this repository.

---

## 1. Tech Stack & Zero-Cost Constraints
- **Framework:** Next.js (App Router) + TypeScript (strict mode) + Tailwind CSS.
- **Database & Auth:** Offline-first `localStorage` via `lib/storage.ts`, with optional cloud sync via `@supabase/supabase-js` (Free Tier). Never force login to use core billing/khata features.
- **AI Runtime:** Official `@google/genai` SDK using `gemini-2.5-flash` ONLY. Never hardcode API keys; always read `GEMINI_API_KEY` server-side in Next.js Route Handlers (`app/api/**`).
- **Deployment Target:** Vercel Free Tier. Keep bundle sizes lean and ensure `npm run build` passes with zero TypeScript or ESLint errors.

---

## 2. Bilingual RTL / LTR Discipline (CRITICAL)
- **Supported Languages:** Urdu (`ur`, `dir="rtl"`, `Noto Sans Arabic`) and English (`en`, `dir="ltr"`, `Inter`).
- **Logical Tailwind Properties ONLY:** Never use physical directional classes (`ml-*`, `mr-*`, `pl-*`, `pr-*`, `text-left`, `text-right`, `left-*`, `right-*`) for layout. Always use logical equivalents (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`, `start-*`, `end-*`).
- **Numbers & Phone Inputs:** Always apply `dir="ltr"` to currency amounts, invoice numbers, dates, IBANs, and phone/WhatsApp inputs so digits never invert in Urdu RTL mode.
- **Zero Hardcoded UI Strings:** Every visible label, button, placeholder, toast, and WhatsApp template must come from the centralized i18n dictionary (`lib/i18n.ts`) with both `ur` and `en` keys.

---

## 3. Business Mode Separation (No UI Bloat)
- Maintain 3 clean modes in `BusinessProfile.mode`: `'shop' | 'agri' | 'freelancer'`.
- **Shared Core:** Invoice Builder, Customer-wise Running Khata (Debit/Udhaar + Credit/Wasooli), Logo Upload, Payment Methods (JazzCash, EasyPaisa, Bank/IBAN), WhatsApp Share, PDF/Print, JSON Backup/Restore.
- **Strict Scoping:**
  - Show Crop Season tags, Cash vs. Harvest-Credit dual pricing, Farm/Bataai Calculator, and AI Spray Advisor **ONLY** when `mode === 'agri'`.
  - Show 80mm thermal receipt toggle and retail catalog units (`kg`, `pcs`, `box`) in `'shop'` mode.
  - Show multi-currency (`PKR`, `USD`, `AED`, `SAR`, `GBP`) and A4 layout focus in `'freelancer'` mode.

---

## 4. Mobile-First UI & Print Standards
- Design for **360px–430px Android screens first** (large tap targets `min-h-[44px]`, sticky bottom/top actions, zero horizontal page overflow).
- Preserve clean `@media print` rules: hide navigation/editors (`.no-print`) and print only the invoice/receipt container cleanly for both **A4** and **80mm thermal** layouts.
- Always compress uploaded business logos client-side via `<canvas>` (max 240px) before storing.

---

## 5. AI Safety & Reliability
- **Voice-to-Entry (`/api/ai/voice-entry`):** Must return strict structured JSON and pre-fill the UI for **1-tap human confirmation**—never auto-save financial records without user review.
- **Agri Spray Advisor (`/api/ai/agri-advisor`):** Always append a clear bilingual disclaimer advising the user to verify dosages and tank-mixes with a local agriculture officer before spraying.
- **Graceful Fallbacks:** If `GEMINI_API_KEY` or Supabase env vars are missing, show a friendly bilingual toast and keep all offline billing/khata features 100% functional.

---

## 6. Verification Checklist (Before Marking Any Phase Done)
1. Test both `ur` (RTL) and `en` (LTR) views on mobile (`375px`) and desktop (`1280px`).
2. Switch across all 3 Business Modes (`shop`, `agri`, `freelancer`) and confirm no layout breakage.
3. Verify zero browser console errors and a clean `npm run build`.