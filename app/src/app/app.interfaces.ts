export interface ISegment {
  areaSqft: number;
  groundSqft: number;
  pitchDeg: number;
  azimuthDeg: number;
  center: { latitude: number; longitude: number };
  boundingBox: {
    sw: { latitude: number; longitude: number };
    ne: { latitude: number; longitude: number };
  };
}

export interface ISummary {
  totalAreaSqft: number;
  totalGroundSqft: number;
  avgPitchDeg: number;
  pitchRatio: string;
  qualityUsed: string;
  segments: ISegment[];
}

export interface ILineItem {
  label: string;
  qty: number;
  unit: string;
  rate: number;
  total: number;
}

export interface IEstimate {
  lines: ILineItem[];
  subtotal: number;
  tax: number;
  total: number;
}

export interface ILineItems {
  eaves: number;
  rakes: number;
  ridge: number;
  valley: number;
}

export interface IGeo {
  lat: number;
  lng: number;
  formattedAddress: string;
}

export interface IMeasureResponse {
  address: string;
  geo: IGeo;
  summary: ISummary;
  lineItems: ILineItems;
  estimate: IEstimate;
  elapsed: string;
  fallback?: string;
}

export interface ILinearFootageItem {
  label: string;
  value: number;
}
