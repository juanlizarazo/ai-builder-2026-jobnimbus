import { ILatLng } from './solarApi.interfaces';
import { ISatelliteImage } from './satelliteImage.interfaces';
import { SATELLITE_IMAGE } from './satelliteImage.constants';

export async function getSatelliteImage(center: ILatLng, apiKey: string): Promise<ISatelliteImage | null> {
  const { zoom, width, height, scale } = SATELLITE_IMAGE;
  const url = new URL('https://maps.googleapis.com/maps/api/staticmap');
  url.searchParams.set('center', `${center.latitude},${center.longitude}`);
  url.searchParams.set('zoom', String(zoom));
  url.searchParams.set('size', `${width}x${height}`);
  url.searchParams.set('scale', String(scale));
  url.searchParams.set('maptype', 'satellite');
  url.searchParams.set('format', 'jpg');
  url.searchParams.set('key', apiKey);

  const response = await fetch(url.toString());

  if (!response.ok) {
    return null;
  }

  const image = Buffer.from(await response.arrayBuffer());

  return {
    dataUrl: `data:image/jpeg;base64,${image.toString('base64')}`,
    center,
    zoom,
    width,
    height,
  };
}
