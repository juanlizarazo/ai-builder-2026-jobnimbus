import Anthropic from '@anthropic-ai/sdk';
import { RoofSummary } from './solarApi';

interface VisionParsed {
  vertices: Array<[number, number]>;
  pitchEstimate: string;
  confidence: 'high' | 'medium' | 'low';
}

export async function visionFallback(
  lat: number,
  lng: number,
  googleApiKey: string,
  anthropicApiKey: string
): Promise<RoofSummary> {
  // Build satellite tile URL
  const zoom = 20;
  const size = '640x640';
  const mapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=${zoom}&size=${size}&scale=2&maptype=satellite&key=${googleApiKey}`;

  // Fetch the satellite image
  const imgRes = await fetch(mapUrl);
  if (!imgRes.ok) throw new Error(`Static Maps error: ${imgRes.status}`);
  const imgBuffer = await imgRes.arrayBuffer();
  const base64Image = Buffer.from(imgBuffer).toString('base64');

  // Meters per pixel at this zoom level and latitude
  const metersPerPixel = (156543.03392 * Math.cos(lat * Math.PI / 180)) / Math.pow(2, zoom);
  // For scale=2, actual image is 1280x1280 but represents 640x640 logical pixels
  const logicalPixels = 640;
  const groundWidthM = metersPerPixel * logicalPixels;

  // Ask Claude vision to identify roof polygon
  const client = new Anthropic({ apiKey: anthropicApiKey });
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: [
        {
          type: 'image',
          source: { type: 'base64', media_type: 'image/png', data: base64Image },
        },
        {
          type: 'text',
          text: `This is a satellite image of a residential rooftop. The image is ${logicalPixels}x${logicalPixels} pixels and covers approximately ${groundWidthM.toFixed(1)}m x ${groundWidthM.toFixed(1)}m of ground.

Please identify the main roof polygon vertices as normalized image coordinates (0,0 = top-left, 1,1 = bottom-right). Also estimate the roof pitch in N:12 format (e.g., "6:12").

Respond with ONLY valid JSON in this exact format:
{
  "vertices": [[x1,y1],[x2,y2],...],
  "pitchEstimate": "6:12",
  "confidence": "high|medium|low"
}`,
        },
      ],
    }],
  });

  let parsed: VisionParsed;
  try {
    const block = response.content[0];
    if (block.type !== 'text') throw new Error('Unexpected response type from Claude');
    const text = block.text;
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in Claude response');
    parsed = JSON.parse(jsonMatch[0]) as VisionParsed;
  } catch (e) {
    throw new Error(`Failed to parse Claude vision response: ${(e as Error).message}`);
  }

  // Shoelace formula for polygon area in normalized coords
  const verts = parsed.vertices;
  let area = 0;
  for (let i = 0; i < verts.length; i++) {
    const j = (i + 1) % verts.length;
    area += verts[i][0] * verts[j][1];
    area -= verts[j][0] * verts[i][1];
  }
  const normalizedArea = Math.abs(area) / 2;

  // Convert to real area
  const groundAreaM2 = normalizedArea * groundWidthM * groundWidthM;

  // Apply pitch multiplier to get actual roof area
  const pitchN = parseFloat(parsed.pitchEstimate || '6:12');
  const pitchDeg = Math.atan(pitchN / 12) * 180 / Math.PI;
  const roofAreaM2 = groundAreaM2 / Math.cos(pitchDeg * Math.PI / 180);

  const totalAreaSqft = Math.round(roofAreaM2 * 10.7639);

  return {
    totalAreaSqft,
    totalGroundSqft: Math.round(groundAreaM2 * 10.7639),
    avgPitchDeg: +pitchDeg.toFixed(1),
    pitchRatio: parsed.pitchEstimate || '6:12',
    segments: [{
      areaSqft: totalAreaSqft,
      groundSqft: Math.round(groundAreaM2 * 10.7639),
      pitchDeg: +pitchDeg.toFixed(1),
      azimuthDeg: 180,
      center: { latitude: lat, longitude: lng },
      boundingBox: {
        sw: { latitude: lat - 0.0002, longitude: lng - 0.0002 },
        ne: { latitude: lat + 0.0002, longitude: lng + 0.0002 },
      },
    }],
    qualityUsed: 'VISION_FALLBACK',
    confidence: parsed.confidence,
  };
}
