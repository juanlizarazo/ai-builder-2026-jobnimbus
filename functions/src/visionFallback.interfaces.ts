export interface IVisionParsed {
  vertices: Array<[number, number]>;
  pitchEstimate: string;
  confidence: 'high' | 'medium' | 'low';
}
