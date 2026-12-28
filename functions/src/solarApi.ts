import {
  ILatLng,
  IBoundingBox,
  IRoofSegment,
  IRoofSummary,
  ISolarRoofSegment,
  ISolarInsights,
} from './solarApi.interfaces';
import { MAX_ROOF_PITCH_DEGREES, QUALITIES } from './solarApi.constants';
import { DemoLimitError } from './demoLimit.error';

export { ILatLng, IBoundingBox, IRoofSegment, IRoofSummary };

export async function getBuildingInsights(
  lat: number,
  lng: number,
  apiKey: string
): Promise<ISolarInsights | null> {
  for (const quality of QUALITIES) {
    const url = new URL('https://solar.googleapis.com/v1/buildingInsights:findClosest');
    url.searchParams.set('location.latitude', String(lat));
    url.searchParams.set('location.longitude', String(lng));
    url.searchParams.set('requiredQuality', quality);
    url.searchParams.set('key', apiKey);

    if (quality === 'BASE') {
      url.searchParams.set('experiments', 'EXPANDED_COVERAGE');
    }

    const response = await fetch(url.toString());

    if (response.ok) {
      const data = await response.json() as Omit<ISolarInsights, '_qualityUsed'>;

      return { ...data, _qualityUsed: quality };
    }

    if (response.status === 429) {
      throw new DemoLimitError();
    }

    if (response.status !== 404) {
      throw new Error(`Solar API error ${response.status}`);
    }
  }

  return null;
}

export function getRoofSegments(insights: ISolarInsights): ISolarRoofSegment[] {
  const segments = insights.solarPotential?.roofSegmentStats ?? [];

  return segments.filter(segment => segment.pitchDegrees <= MAX_ROOF_PITCH_DEGREES);
}

export function summarize(insights: ISolarInsights): IRoofSummary {
  const segments = getRoofSegments(insights);
  const totalAreaM2 = segments.reduce((sum: number, segment: ISolarRoofSegment) => sum + segment.stats.areaMeters2, 0);
  const totalGroundM2 = segments.reduce((sum: number, segment: ISolarRoofSegment) => sum + segment.stats.groundAreaMeters2, 0);
  const totalAreaSqft = totalAreaM2 * 10.7639;

  const avgPitchDeg = segments.reduce(
    (sum: number, segment: ISolarRoofSegment) => sum + segment.pitchDegrees * segment.stats.areaMeters2, 0
  ) / totalAreaM2;

  const pitchRatio = Math.tan(avgPitchDeg * Math.PI / 180) * 12;

  return {
    totalAreaSqft: Math.round(totalAreaSqft),
    totalGroundSqft: Math.round(totalGroundM2 * 10.7639),
    avgPitchDeg: +avgPitchDeg.toFixed(1),
    pitchRatio: `${pitchRatio.toFixed(1)}:12`,
    segments: segments.map((segment: ISolarRoofSegment) => ({
      areaSqft: Math.round(segment.stats.areaMeters2 * 10.7639),
      groundSqft: Math.round(segment.stats.groundAreaMeters2 * 10.7639),
      pitchDeg: +segment.pitchDegrees.toFixed(1),
      azimuthDeg: +segment.azimuthDegrees.toFixed(1),
      center: segment.center,
      boundingBox: segment.boundingBox,
    })),
    qualityUsed: insights._qualityUsed,
  };
}
