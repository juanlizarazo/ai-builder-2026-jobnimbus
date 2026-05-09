export interface IEstimateLine {
  label: string;
  qty: number;
  unit: string;
  rate: number;
  total: number;
}

export interface IEstimate {
  lines: IEstimateLine[];
  subtotal: number;
  tax: number;
  total: number;
}
