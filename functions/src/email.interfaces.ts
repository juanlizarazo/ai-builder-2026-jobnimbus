import { IRoofSummary } from './solarApi.interfaces';
import { ILineItems } from './lineItems.interfaces';
import { IEstimate } from './estimate.interfaces';

export interface ISendEstimateEmailParams {
  to: string;
  address: string;
  geo?: { lat: number; lng: number };
  summary: IRoofSummary;
  lineItems: ILineItems;
  estimate: IEstimate;
  resendApiKey: string;
}
