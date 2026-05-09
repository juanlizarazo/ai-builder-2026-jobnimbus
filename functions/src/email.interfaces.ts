import { IRoofSummary } from './solarApi.interfaces';
import { ILineItems } from './lineItems.interfaces';
import { IEstimate } from './estimate.interfaces';

export interface ISendEstimateEmailParams {
  to: string;
  address: string;
  summary: IRoofSummary;
  lineItems: ILineItems;
  estimate: IEstimate;
  resendApiKey: string;
}
