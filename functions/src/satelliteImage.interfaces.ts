import { ILatLng } from './solarApi.interfaces';

export interface ISatelliteImage {
  dataUrl: string;
  center: ILatLng;
  zoom: number;
  width: number;
  height: number;
}
