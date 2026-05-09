import { onRequest } from 'firebase-functions/v2/https';
import { setGlobalOptions } from 'firebase-functions/v2';
import { defineSecret } from 'firebase-functions/params';
import * as logger from 'firebase-functions/logger';
import { geocode } from './geocode';
import { getBuildingInsights, summarize } from './solarApi';
import { estimateLinearFeet } from './lineItems';
import { buildEstimate } from './estimate';
import { visionFallback } from './visionFallback';
import { sendEstimateEmail } from './email';

setGlobalOptions({ region: 'us-central1', maxInstances: 10, minInstances: 1 });

const googleApiKey = defineSecret('GOOGLE_API_KEY');
const anthropicApiKey = defineSecret('ANTHROPIC_API_KEY');
const resendApiKey = defineSecret('RESEND_API_KEY');

export const measure = onRequest(
  { cors: true, secrets: [googleApiKey, anthropicApiKey] },
  async (req, res) => {
    const start = Date.now();

    try {
      const address = (req.body?.address || req.query?.address) as string | undefined;

      if (!address) {
        res.status(400).json({ error: 'address required' });

        return;
      }

      const gKey = process.env.GOOGLE_API_KEY as string;
      const aKey = process.env.ANTHROPIC_API_KEY as string;

      const geo = await geocode(address, gKey);

      if (!geo) {
        res.status(404).json({ error: 'address not found' });

        return;
      }

      let summary;
      let usedFallback = false;

      const insights = await getBuildingInsights(geo.lat, geo.lng, gKey);

      if (insights) {
        summary = summarize(insights);
      } else {
        logger.info('Solar API miss — using vision fallback', { address });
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
      logger.error('measure function error', { error: (err as Error).message });
      res.status(500).json({ error: (err as Error).message });
    }
  }
);

export const sendEstimate = onRequest(
  { cors: true, secrets: [resendApiKey] },
  async (req, res) => {
    try {
      const { to, address, summary, lineItems, estimate } = req.body as {
        to: string;
        address: string;
        summary: Parameters<typeof sendEstimateEmail>[0]['summary'];
        lineItems: Parameters<typeof sendEstimateEmail>[0]['lineItems'];
        estimate: Parameters<typeof sendEstimateEmail>[0]['estimate'];
      };

      if (!to || !address) {
        res.status(400).json({ error: 'to and address required' });

        return;
      }

      const rKey = process.env.RESEND_API_KEY as string;
      const result = await sendEstimateEmail({ to, address, summary, lineItems, estimate, resendApiKey: rKey });
      res.json({ success: true, id: result.id });
    } catch (err) {
      logger.error('sendEstimate function error', { error: (err as Error).message });
      res.status(500).json({ error: (err as Error).message });
    }
  }
);
