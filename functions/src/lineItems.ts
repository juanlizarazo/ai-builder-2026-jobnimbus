import { IRoofSegment } from './solarApi.interfaces';
import { ILineItems } from './lineItems.interfaces';

export { ILineItems };

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const earthRadiusMeters = 6371000;
  const phi1 = lat1 * Math.PI / 180;
  const phi2 = lat2 * Math.PI / 180;
  const deltaPhi = (lat2 - lat1) * Math.PI / 180;
  const deltaLambda = (lng2 - lng1) * Math.PI / 180;
  const sinHalfDeltaPhi = Math.sin(deltaPhi / 2);
  const sinHalfDeltaLambda = Math.sin(deltaLambda / 2);
  const squaredChord = sinHalfDeltaPhi ** 2 + Math.cos(phi1) * Math.cos(phi2) * sinHalfDeltaLambda ** 2;

  return 2 * earthRadiusMeters * Math.atan2(Math.sqrt(squaredChord), Math.sqrt(1 - squaredChord));
}

export function estimateLinearFeet(segments: IRoofSegment[]): ILineItems {
  let eavesFt = 0;
  let rakesFt = 0;
  let ridgeFt = 0;
  let valleyFt = 0;

  for (const segment of segments) {
    const boundingBox = segment.boundingBox;
    const widthM = haversine(boundingBox.sw.latitude, boundingBox.sw.longitude, boundingBox.sw.latitude, boundingBox.ne.longitude);
    const heightM = haversine(boundingBox.sw.latitude, boundingBox.sw.longitude, boundingBox.ne.latitude, boundingBox.sw.longitude);
    const widthFt = widthM * 3.28084;
    const heightFt = heightM * 3.28084;
    eavesFt += Math.max(widthFt, heightFt);
    rakesFt += Math.min(widthFt, heightFt) * 2;
  }

  ridgeFt = eavesFt * 0.30;
  valleyFt = eavesFt * 0.15;

  return {
    eaves: Math.round(eavesFt),
    rakes: Math.round(rakesFt),
    ridge: Math.round(ridgeFt),
    valley: Math.round(valleyFt),
  };
}
