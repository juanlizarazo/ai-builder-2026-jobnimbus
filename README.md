# SkyQuote

**Type a US address and get the roof measured slope by slope, with a draft replacement estimate.**

Live at [skyquote.mindignitegroup.com](https://skyquote.mindignitegroup.com).

Built by Juan Lizarazo at JobNimbus AI Builder Day 2026, and now one of the [Mindignite Group Labs](https://mindignitegroup.com/#labs) projects. It is an independent demo and is not a JobNimbus product.

## How it works

```
Address
  → Google Geocoding API (latitude and longitude)
  → Google Solar API (HIGH quality, then MEDIUM, then BASE)
  → summarize(): total area, average pitch, one entry per roof slope
  → estimateLinearFeet(): rough eaves, rakes, ridge and valley lengths
  → buildEstimate(): line items at sample prices
  → Google Maps Static API: satellite picture, with the slopes numbered on top
```

The Solar API returns the area of each roof slope with the pitch already counted, so the total is the real roof surface and not the ground footprint.

Surfaces steeper than 60 degrees are left out, because they are usually walls. A steep mansard roof can come out too small for the same reason.

The estimate uses sample prices from `functions/src/estimate.constants.ts`. It is not a quote. Edge lengths are guesses from each slope's bounding box.

## Accuracy

At the hackathon the total area was compared with known measurements of five houses. The errors were −0.2%, +0.6%, +0.9%, +1.4% and +7.0%.

## What changed since the hackathon

- The fallback that measured a satellite picture with Claude is gone, so there is no AI bill on a public page. It is in the git history.
- The form that emailed an estimate to any address is gone, because anyone could have used it to send mail.
- The satellite picture comes from Google, as the Solar API rules require.

## Stack

| Layer | Tech |
|---|---|
| Frontend | Angular 21 and Tailwind CSS |
| Backend | One Firebase function (Node 22) |
| Hosting | Firebase Hosting |
| Data | Google Solar, Geocoding and Maps Static APIs |

## Cost control

- The function runs only when someone uses it, with at most two instances.
- Daily limits on the Google APIs are set in the Google Cloud project, not in this code. When a limit is reached, the app asks the visitor to come back tomorrow.
- Addresses are not saved or logged by the app.

## Local development

```bash
cd functions && yarn install && yarn serve
cd app && yarn install && yarn start
```

The function needs `functions/.env.local` with `GOOGLE_API_KEY=...`. The key is a secret, so never commit it.

```bash
cd app && yarn ng test --watch=false
```

## Deploy

```bash
(cd app && yarn install && yarn build)
(cd functions && yarn install && yarn build)
firebase deploy --only functions,hosting --project mindignite-skyquote
```
