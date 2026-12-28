import { IGeoResult } from './geocode.interfaces';
import { DemoLimitError } from './demoLimit.error';

export { IGeoResult };

const AREA_RESULT_TYPES = ['country', 'administrative_area_level_1', 'administrative_area_level_2', 'locality', 'postal_code', 'route'];

export async function geocode(address: string, apiKey: string): Promise<IGeoResult | null> {
  const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
  url.searchParams.set('address', address);
  url.searchParams.set('components', 'country:US');
  url.searchParams.set('key', apiKey);

  const response = await fetch(url.toString());
  const data = await response.json() as {
    status: string;
    results: Array<{
      types: string[];
      geometry: { location: { lat: number; lng: number } };
      formatted_address: string;
    }>;
  };

  if (data.status === 'OVER_QUERY_LIMIT' || data.status === 'OVER_DAILY_LIMIT') {
    throw new DemoLimitError();
  }

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new Error(`Geocoding error ${data.status}`);
  }

  const firstResult = data.results[0];

  if (!firstResult || firstResult.types.some(type => AREA_RESULT_TYPES.includes(type))) {
    return null;
  }

  const { lat, lng } = firstResult.geometry.location;

  return { lat, lng, formattedAddress: firstResult.formatted_address };
}
