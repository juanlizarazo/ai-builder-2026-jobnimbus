const QUALITIES = ['HIGH', 'MEDIUM', 'BASE'] as const;

export interface ILatLng {
  latitude: number;
  longitude: number;
}

export interface IBoundingBox {
  sw: ILatLng;
  ne: ILatLng;
}

export interface IRoofSegment {
  areaSqft: number;
  groundSqft: number;
  pitchDeg: number;
  azimuthDeg: number;
  center: ILatLng;
  boundingBox: IBoundingBox;
}

export interface IRoofSummary {
  totalAreaSqft: number;
  totalGroundSqft: number;
  avgPitchDeg: number;
  pitchRatio: string;
  segments: IRoofSegment[];
  qualityUsed: string;
  confidence?: string;
}

interface ISolarSegmentStats {
  areaMeters2: number;
  groundAreaMeters2: number;
}

interface ISolarRoofSegment {
  stats: ISolarSegmentStats;
  pitchDegrees: number;
  azimuthDegrees: number;
  center: ILatLng;
  boundingBox: IBoundingBox;
}

interface ISolarInsights {
  solarPotential: {
    roofSegmentStats: ISolarRoofSegment[];
  };
  _qualityUsed: string;
}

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

    const res = await fetch(url.toString());

    if (res.ok) {
      const data = await res.json() as Omit<ISolarInsights, '_qualityUsed'>;

      return { ...data, _qualityUsed: quality };
    }

    if (res.status !== 404) {
      const body = await res.text();
      throw new Error(`Solar API error ${res.status}: ${body}`);
    }
  }

  return null;
}

export function summarize(insights: ISolarInsights): IRoofSummary {
  const segments = insights.solarPotential.roofSegmentStats;
  const totalAreaM2 = segments.reduce((sum, segment) => sum + segment.stats.areaMeters2, 0);
  const totalGroundM2 = segments.reduce((sum, segment) => sum + segment.stats.groundAreaMeters2, 0);
  const totalAreaSqft = totalAreaM2 * 10.7639;

  const avgPitchDeg = segments.reduce(
    (sum, segment) => sum + segment.pitchDegrees * segment.stats.areaMeters2, 0
  ) / totalAreaM2;

  const pitchRatio = Math.tan(avgPitchDeg * Math.PI / 180) * 12;

  return {
    totalAreaSqft: Math.round(totalAreaSqft),
    totalGroundSqft: Math.round(totalGroundM2 * 10.7639),
    avgPitchDeg: +avgPitchDeg.toFixed(1),
    pitchRatio: `${pitchRatio.toFixed(1)}:12`,
    segments: segments.map(segment => ({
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
