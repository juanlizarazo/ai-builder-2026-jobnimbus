export interface GeoResult {
  lat: number;
  lng: number;
  formattedAddress: string;
}

export async function geocode(address: string, apiKey: string): Promise<GeoResult | null> {
  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
  url.searchParams.set('address', address);
  url.searchParams.set('key', apiKey);

  const res = await fetch(url.toString());
  const data = await res.json() as {
    status: string;
    results: Array<{
      geometry: { location: { lat: number; lng: number } };
      formatted_address: string;
    }>;
  };

  if (data.status !== 'OK' || !data.results.length) {
    return null;
  }

  const result = data.results[0];
  const { lat, lng } = result.geometry.location;
  return { lat, lng, formattedAddress: result.formatted_address };
}
