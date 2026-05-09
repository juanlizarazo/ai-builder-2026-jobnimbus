const fetch = require('node-fetch');

const QUALITIES = ['HIGH', 'MEDIUM', 'BASE'];

async function getBuildingInsights(lat, lng, apiKey) {
  for (const quality of QUALITIES) {
    const url = new URL('https://solar.googleapis.com/v1/buildingInsights:findClosest');
    url.searchParams.set('location.latitude', lat);
    url.searchParams.set('location.longitude', lng);
    url.searchParams.set('requiredQuality', quality);
    url.searchParams.set('key', apiKey);
    if (quality === 'BASE') url.searchParams.set('experiments', 'EXPANDED_COVERAGE');

    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      return { ...data, _qualityUsed: quality };
    }
    if (res.status !== 404) {
      const body = await res.text();
      throw new Error(`Solar API error ${res.status}: ${body}`);
    }
  }
  return null;
}

function summarize(insights) {
  const segments = insights.solarPotential.roofSegmentStats;
  const totalAreaM2 = segments.reduce((sum, s) => sum + s.stats.areaMeters2, 0);
  const totalGroundM2 = segments.reduce((sum, s) => sum + s.stats.groundAreaMeters2, 0);
  const totalAreaSqft = totalAreaM2 * 10.7639;

  const avgPitchDeg = segments.reduce(
    (sum, s) => sum + s.pitchDegrees * s.stats.areaMeters2, 0
  ) / totalAreaM2;

  const pitchRatio = Math.tan(avgPitchDeg * Math.PI / 180) * 12;

  return {
    totalAreaSqft: Math.round(totalAreaSqft),
    totalGroundSqft: Math.round(totalGroundM2 * 10.7639),
    avgPitchDeg: +avgPitchDeg.toFixed(1),
    pitchRatio: `${pitchRatio.toFixed(1)}:12`,
    segments: segments.map(s => ({
      areaSqft: Math.round(s.stats.areaMeters2 * 10.7639),
      groundSqft: Math.round(s.stats.groundAreaMeters2 * 10.7639),
      pitchDeg: +s.pitchDegrees.toFixed(1),
      azimuthDeg: +s.azimuthDegrees.toFixed(1),
      center: s.center,
      boundingBox: s.boundingBox,
    })),
    qualityUsed: insights._qualityUsed,
  };
}

module.exports = { getBuildingInsights, summarize };
