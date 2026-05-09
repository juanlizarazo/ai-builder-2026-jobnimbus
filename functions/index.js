const { onRequest } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2');
const { defineSecret } = require('firebase-functions/params');
const { geocode } = require('./src/geocode');
const { getBuildingInsights, summarize } = require('./src/solarApi');
const { estimateLinearFeet } = require('./src/lineItems');
const { buildEstimate } = require('./src/estimate');
const { visionFallback } = require('./src/visionFallback');
const { sendEstimateEmail } = require('./src/email');

setGlobalOptions({ region: 'us-central1', maxInstances: 10, minInstances: 1 });

const googleApiKey = defineSecret('GOOGLE_API_KEY');
const anthropicApiKey = defineSecret('ANTHROPIC_API_KEY');
const resendApiKey = defineSecret('RESEND_API_KEY');

exports.measure = onRequest(
  { cors: true, secrets: [googleApiKey, anthropicApiKey] },
  async (req, res) => {
    const start = Date.now();
    try {
      const address = req.body?.address || req.query?.address;
      if (!address) return res.status(400).json({ error: 'address required' });

      const gKey = process.env.GOOGLE_API_KEY;
      const aKey = process.env.ANTHROPIC_API_KEY;

      const geo = await geocode(address, gKey);
      if (!geo) return res.status(404).json({ error: 'address not found' });

      let summary;
      let usedFallback = false;

      const insights = await getBuildingInsights(geo.lat, geo.lng, gKey);

      if (insights) {
        summary = summarize(insights);
      } else {
        console.log('Solar API miss — using vision fallback for', address);
        summary = await visionFallback(geo.lat, geo.lng, gKey, aKey);
        usedFallback = true;
      }

      const lineItems = estimateLinearFeet(summary.segments);
      const estimate = buildEstimate(summary, lineItems);
      const elapsed = ((Date.now() - start) / 1000).toFixed(1);

      res.json({
        address: geo.formattedAddress,
        geo,
        summary,
        lineItems,
        estimate,
        elapsed,
        ...(usedFallback && { fallback: 'vision' }),
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  }
);

exports.sendEstimate = onRequest(
  { cors: true, secrets: [resendApiKey] },
  async (req, res) => {
    try {
      const { to, address, summary, lineItems, estimate } = req.body;
      if (!to || !address) return res.status(400).json({ error: 'to and address required' });

      const rKey = process.env.RESEND_API_KEY;
      const result = await sendEstimateEmail({ to, address, summary, lineItems, estimate, resendApiKey: rKey });
      res.json({ success: true, id: result.id });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  }
);
