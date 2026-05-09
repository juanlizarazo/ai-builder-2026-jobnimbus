function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const φ1 = lat1 * Math.PI / 180, φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(Δφ/2)**2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2)**2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function estimateLinearFeet(segments) {
  let eavesFt = 0, rakesFt = 0, ridgeFt = 0, valleyFt = 0;

  for (const seg of segments) {
    const bb = seg.boundingBox;
    const widthM = haversine(bb.sw.latitude, bb.sw.longitude, bb.sw.latitude, bb.ne.longitude);
    const heightM = haversine(bb.sw.latitude, bb.sw.longitude, bb.ne.latitude, bb.sw.longitude);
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

module.exports = { estimateLinearFeet };
