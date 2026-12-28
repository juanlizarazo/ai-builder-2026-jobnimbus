export interface ILatLng {
  latitude: number;
  longitude: number;
}

export interface IBoundingBox {
  sw: ILatLng;
  ne: ILatLng;
}

export interface IRoofSegment {
  areaSqft: number;
  groundSqft: number;
  pitchDeg: number;
  azimuthDeg: number;
  center: ILatLng;
  boundingBox: IBoundingBox;
}

export interface IRoofSummary {
  totalAreaSqft: number;
  totalGroundSqft: number;
  avgPitchDeg: number;
  pitchRatio: string;
  segments: IRoofSegment[];
  qualityUsed: string;
}

export interface ISolarSegmentStats {
  areaMeters2: number;
  groundAreaMeters2: number;
}

export interface ISolarRoofSegment {
  stats: ISolarSegmentStats;
  pitchDegrees: number;
  azimuthDegrees: number;
  center: ILatLng;
  boundingBox: IBoundingBox;
}

export interface ISolarInsights {
  center: ILatLng;
  boundingBox: IBoundingBox;
  solarPotential: {
    roofSegmentStats: ISolarRoofSegment[];
  };
  _qualityUsed: string;
}
