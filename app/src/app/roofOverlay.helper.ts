import { ILatLng, ISatelliteImage, ISegment } from './app.interfaces';
import { IRoofMarker } from './roofOverlay.interfaces';

const TILE_SIZE = 256;
const MAX_MARKERS = 12;

export class RoofOverlayHelper {
  public static getDirection(azimuthDeg: number): string {
    const directions = ['North', 'East', 'South', 'West'];

    return directions[Math.floor((((azimuthDeg % 360) + 45) % 360) / 90)];
  }

  public static getColor(azimuthDeg: number): string {
    const colors: Record<string, string> = {
      North: '#1D4ED8',
      East: '#7C3AED',
      South: '#BE123C',
      West: '#047857',
    };

    return colors[RoofOverlayHelper.getDirection(azimuthDeg)];
  }

  public static sortByArea(segments: ISegment[]): ISegment[] {
    return [...segments].sort((first, second) => second.areaSqft - first.areaSqft);
  }

  public static getMarkers(sortedSegments: ISegment[], image: ISatelliteImage): IRoofMarker[] {
    const imageCenter = RoofOverlayHelper._toWorldPixels(image.center, image.zoom);

    return sortedSegments
      .slice(0, MAX_MARKERS)
      .map((segment, index) => {
        const point = RoofOverlayHelper._toWorldPixels(segment.center, image.zoom);

        return {
          rank: index + 1,
          xPercent: 50 + ((point.x - imageCenter.x) / image.width) * 100,
          yPercent: 50 + ((point.y - imageCenter.y) / image.height) * 100,
          color: RoofOverlayHelper.getColor(segment.azimuthDeg),
        };
      })
      .filter(marker => marker.xPercent > 2 && marker.xPercent < 98 && marker.yPercent > 4 && marker.yPercent < 90);
  }

  private static _toWorldPixels(point: ILatLng, zoom: number): { x: number; y: number } {
    const worldSize = TILE_SIZE * 2 ** zoom;
    const sine = Math.sin((point.latitude * Math.PI) / 180);

    return {
      x: ((point.longitude + 180) / 360) * worldSize,
      y: (0.5 - Math.log((1 + sine) / (1 - sine)) / (4 * Math.PI)) * worldSize,
    };
  }
}
