import { onRequest } from 'firebase-functions/v2/https';
import { setGlobalOptions } from 'firebase-functions/v2';
import { defineSecret } from 'firebase-functions/params';
import * as logger from 'firebase-functions/logger';
import { geocode } from './geocode';
import { getBuildingInsights, getRoofSegments, summarize } from './solarApi';
import { getSatelliteImage } from './satelliteImage';
import { estimateLinearFeet } from './lineItems';
import { buildEstimate } from './estimate';
import { DemoLimitError } from './demoLimit.error';

setGlobalOptions({ region: 'us-central1', maxInstances: 2, minInstances: 0 });

const MAX_ADDRESS_LENGTH = 200;
const googleApiKey = defineSecret('GOOGLE_API_KEY');

export const measure = onRequest(
  { cors: false, secrets: [googleApiKey] },
  async (request, response) => {
    const start = Date.now();

    if (request.method !== 'POST') {
      response.status(405).json({ error: 'Use POST.' });

      return;
    }

    const address: unknown = request.body?.address;

    if (typeof address !== 'string' || !address.trim() || address.length > MAX_ADDRESS_LENGTH) {
      response.status(400).json({ error: 'Enter a US street address.' });

      return;
    }

    try {
      const apiKey = googleApiKey.value();
      const geo = await geocode(address.trim(), apiKey);

      if (!geo) {
        response.status(404).json({ error: 'We could not find that address. Check the spelling and add the city and state.' });

        return;
      }

      const insights = await getBuildingInsights(geo.lat, geo.lng, apiKey);

      if (!insights || !getRoofSegments(insights).length) {
        response.status(404).json({ error: 'Google has no roof data for that address yet. Try another one.' });

        return;
      }

      const summary = summarize(insights);
      const lineItems = estimateLinearFeet(summary.segments);
      const estimate = buildEstimate(summary, lineItems);
      const satelliteImage = await getSatelliteImage(insights.boundingBox, apiKey);
      const elapsed = ((Date.now() - start) / 1000).toFixed(1);

      response.set('Cache-Control', 'no-store');
      response.json({ address: geo.formattedAddress, geo, summary, lineItems, estimate, satelliteImage, elapsed });
    } catch (error) {
      if (error instanceof DemoLimitError) {
        logger.warn('Daily demo limit reached');
        response.status(429).json({ error: 'This demo has reached its limit for today. Please come back tomorrow.' });

        return;
      }

      logger.error('measure failed', { error: (error as Error).message });
      response.status(500).json({ error: 'Something went wrong while measuring that roof. Please try again.' });
    }
  }
);
