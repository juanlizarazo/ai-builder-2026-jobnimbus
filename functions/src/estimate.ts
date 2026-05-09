import { RoofSummary } from './solarApi';
import { LineItems } from './lineItems';

const RATES = {
  shingles_per_sq: 105,
  underlayment_per_sq: 25,
  drip_edge_per_lf: 2.5,
  ridge_cap_per_lf: 6,
  valley_metal_per_lf: 8,
  step_flashing_per_lf: 7,
  tear_off_per_sq: 75,
  disposal_flat: 450,
  labor_per_sq: 250,
  waste_factor: 1.12,
};

export interface EstimateLine {
  label: string;
  qty: number;
  unit: string;
  rate: number;
  total: number;
}

export interface Estimate {
  lines: EstimateLine[];
  subtotal: number;
  tax: number;
  total: number;
}

function pitchLaborMultiplier(pitchRatio: string): number {
  const n = parseFloat(pitchRatio);
  if (n <= 6) return 1.0;
  if (n <= 8) return 1.15;
  if (n <= 10) return 1.35;
  return 1.6;
}

export function buildEstimate(summary: RoofSummary, lineItems: LineItems): Estimate {
  const sq = (summary.totalAreaSqft * RATES.waste_factor) / 100;
  const pitchMult = pitchLaborMultiplier(summary.pitchRatio);

  const lines: EstimateLine[] = [
    { label: 'Tear-off existing roof', qty: sq, unit: 'sq', rate: RATES.tear_off_per_sq, total: sq * RATES.tear_off_per_sq },
    { label: 'Architectural shingles', qty: sq, unit: 'sq', rate: RATES.shingles_per_sq, total: sq * RATES.shingles_per_sq },
    { label: 'Synthetic underlayment', qty: sq, unit: 'sq', rate: RATES.underlayment_per_sq, total: sq * RATES.underlayment_per_sq },
    { label: 'Drip edge', qty: lineItems.eaves + lineItems.rakes, unit: 'lf', rate: RATES.drip_edge_per_lf, total: (lineItems.eaves + lineItems.rakes) * RATES.drip_edge_per_lf },
    { label: 'Ridge cap shingles', qty: lineItems.ridge, unit: 'lf', rate: RATES.ridge_cap_per_lf, total: lineItems.ridge * RATES.ridge_cap_per_lf },
    { label: 'Valley metal', qty: lineItems.valley, unit: 'lf', rate: RATES.valley_metal_per_lf, total: lineItems.valley * RATES.valley_metal_per_lf },
    { label: 'Labor', qty: sq, unit: 'sq', rate: RATES.labor_per_sq * pitchMult, total: sq * RATES.labor_per_sq * pitchMult },
    { label: 'Disposal & dump fees', qty: 1, unit: 'flat', rate: RATES.disposal_flat, total: RATES.disposal_flat },
  ];

  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const tax = subtotal * 0.07;
  const total = subtotal + tax;

  return {
    lines: lines.map(l => ({
      ...l,
      qty: +l.qty.toFixed(2),
      rate: +l.rate.toFixed(2),
      total: Math.round(l.total),
    })),
    subtotal: Math.round(subtotal),
    tax: Math.round(tax),
    total: Math.round(total),
  };
}
