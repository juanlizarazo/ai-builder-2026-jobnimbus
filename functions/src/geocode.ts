import { IGeoResult } from './geocode.interfaces';

export { IGeoResult };

export async function geocode(address: string, apiKey: string): Promise<IGeoResult | null> {
  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
  url.searchParams.set('address', address);
  url.searchParams.set('key', apiKey);

  const response = await fetch(url.toString());
  const data = await response.json() as {
    status: string;
    results: Array<{
      geometry: { location: { lat: number; lng: number } };
      formatted_address: string;
    }>;
  };

  if (data.status !== 'OK' || !data.results.length) {
    return null;
  }

  const firstResult = data.results[0];
  const { lat, lng } = firstResult.geometry.location;

  return { lat, lng, formattedAddress: firstResult.formatted_address };
}
