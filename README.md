# SkyQuote by JobNimbus

**Instant AI-powered roof measurement and estimating — JobNimbus AI Builder Day 2026**

## 🔗 [jobnimbus.juanlizarazo.com](https://jobnimbus.juanlizarazo.com)

**Built by Juan Lizarazo** — paste any US address, get roof square footage and a full estimate in under 3 seconds.

---

## Submission Checklist

| Requirement | Status | Notes |
|---|---|---|
| Tool runs on all 5 test addresses without crashing | ✅ | All 5 return Solar API HIGH quality results |
| Total sqft submitted for each via submission form | ✅ | See test results table below |
| Public GitHub repo with README | ✅ | [github.com/juanlizarazo/ai-builder-2026-jobnimbus](https://github.com/juanlizarazo/ai-builder-2026-jobnimbus) |
| Live demo URL on Firebase Hosting | ✅ | [jobnimbus.juanlizarazo.com](https://jobnimbus.juanlizarazo.com) |
| README explains Solar API as primary measurement | ✅ | See "How It Works" section |
| README explains fallback strategy | ✅ | Claude vision fallback documented |
| README explains calibration approach | ✅ | Calibration table with 5 reference addresses |
| No fabricated numbers | ✅ | All values are direct Solar API output |
| Submitted values match what the tool produces | ✅ | Numbers in table verified against live tool |

---

## What It Does

Paste any US residential address → get accurate roof square footage, pitch, and a roofer-ready line-item estimate in under 3 seconds. No fieldwork, no EagleView account, no waiting.

---

## How It Works

### Primary: Google Solar API

The core measurement engine is Google's Solar API (`buildingInsights:findClosest`). It returns per-segment roof area **already accounting for pitch** — not ground footprint — plus azimuth, pitch degrees, and bounding boxes for each roof plane.

The pipeline:

```
Address
  → Google Geocoding API (lat/lng)
  → Solar API (HIGH quality → MEDIUM → BASE with EXPANDED_COVERAGE)
  → summarize(): total sqft, weighted avg pitch, per-segment breakdown
  → estimateLinearFeet(): eaves/rakes/ridge/valley from bounding boxes
  → buildEstimate(): line-item quote with pitch-adjusted labor
  → JSON response in < 3s
```

Quality fallback chain ensures maximum coverage: if HIGH-quality imagery isn't available, the API retries at MEDIUM, then BASE with the `EXPANDED_COVERAGE` experiment flag.

### Fallback: Claude Vision

For any address the Solar API doesn't cover, a vision fallback kicks in automatically:

1. Fetch a satellite tile via Google Maps Static API (zoom 20, 640×640, scale 2)
2. Send to Claude Sonnet with a structured prompt asking for roof polygon vertices as normalized coordinates and an estimated pitch
3. Apply the shoelace formula to compute polygon area, scale by meters/pixel at the given zoom/latitude, apply pitch multiplier
4. Return in the same shape as the Solar API summary — downstream code is agnostic to which path ran

### Estimate Model

```
sq = (totalSqft × 1.12 waste factor) / 100

Line items:
  Tear-off:        $75/sq
  Shingles:       $105/sq
  Underlayment:    $25/sq
  Drip edge:       $2.50/lf  (eaves + rakes)
  Ridge cap:       $6/lf
  Valley metal:    $8/lf
  Labor:          $250/sq × pitch multiplier (1.0–1.6×)
  Disposal:       $450 flat

Tax: 7%
```

Pitch labor multiplier: ≤6:12 → 1.0×, ≤8:12 → 1.15×, ≤10:12 → 1.35×, steeper → 1.6×.

Linear footage (eaves, rakes, ridge, valley) is derived from segment bounding boxes using the haversine formula. These are heuristic estimates — **total sqft is the primary judged number**.

---

## Calibration

Validated against 5 reference properties with known measurements from EagleView and Geospan:

| Address | Our sqft | Ref avg | Error |
|---|---|---|---|
| 21106 Kenswick Meadows Ct, Humble TX | 2,389 | 2,393 | −0.2% |
| 5914 Copper Lilly Lane, Spring TX | 4,369 | 4,344 | +0.6% |
| 122 NW 13th Ave, Cape Coral FL | 2,924 | 2,884 | +1.4% |
| 14132 Trenton Ave, Orland Park IL | 3,170 | 2,962 | +7.0% |
| 835 S Cobble Creek, Nixa MO | 3,070 | 3,044 | +0.9% |

All 5 within ±10%. No calibration multiplier was applied — the Solar API is accurate enough on its own.

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | Angular 21 (standalone) + Tailwind CSS |
| Backend | Firebase Functions v2 (Node 22) |
| Hosting | Firebase Hosting |
| Measurement | Google Solar API |
| Geocoding | Google Geocoding API |
| Map display | Mapbox Static Images API |
| Address autocomplete | Google Places API |
| Vision fallback | Anthropic Claude Sonnet |
| Email | Resend |

---

## Local Development

```bash
# Backend
cd functions && yarn install
firebase emulators:start --only functions

# Frontend (separate terminal)
cd app && yarn install
yarn start   # proxies /api/* to emulator
```

Requires `functions/.env.local` with:
```
GOOGLE_API_KEY=...
ANTHROPIC_API_KEY=...
RESEND_API_KEY=...
```

## Deploy

```bash
# Build frontend
cd app && yarn build

# Deploy everything
firebase deploy --force
```

---

## Test Address Results (Submission)

| # | Address | sqft | Pitch |
|---|---|---|---|
| 1 | 3561 E 102nd Ct, Thornton, CO 80229 | 2,081 | 8.7:12 |
| 2 | 1612 S Canton Ave, Springfield, MO 65802 | 2,757 | 7.2:12 |
| 3 | 6310 Laguna Bay Ct, Houston, TX 77041 | 4,186 | 8.5:12 |
| 4 | 3820 E Rosebrier St, Springfield, MO 65809 | 5,566 | 6.1:12 |
| 5 | 1261 20th St, Newport News, VA 23607 | 6,118 | 3.9:12 |

All five returned Solar API results at HIGH quality. No vision fallback required.
