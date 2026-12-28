import { IBoundingBox } from './solarApi.interfaces';
import { ISatelliteImage } from './satelliteImage.interfaces';
import { SATELLITE_IMAGE } from './satelliteImage.constants';

const TILE_SIZE = 256;

export function getZoomToFit(boundingBox: IBoundingBox): number {
  const { maxZoom, minZoom, roofShare, width, height } = SATELLITE_IMAGE;
  const middleLatitude = (boundingBox.sw.latitude + boundingBox.ne.latitude) / 2;
  const widthInWorlds = Math.abs(boundingBox.ne.longitude - boundingBox.sw.longitude) / 360;
  const heightInWorlds =
    Math.abs(boundingBox.ne.latitude - boundingBox.sw.latitude) / 360 / Math.cos((middleLatitude * Math.PI) / 180);

  for (let zoom = maxZoom; zoom > minZoom; zoom--) {
    const worldSize = TILE_SIZE * 2 ** zoom;

    if (widthInWorlds * worldSize <= width * roofShare && heightInWorlds * worldSize <= height * roofShare) {
      return zoom;
    }
  }

  return minZoom;
}

export async function getSatelliteImage(boundingBox: IBoundingBox, apiKey: string): Promise<ISatelliteImage | null> {
  const { width, height, scale } = SATELLITE_IMAGE;
  const zoom = getZoomToFit(boundingBox);
  const center = {
    latitude: (boundingBox.sw.latitude + boundingBox.ne.latitude) / 2,
    longitude: (boundingBox.sw.longitude + boundingBox.ne.longitude) / 2,
  };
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
