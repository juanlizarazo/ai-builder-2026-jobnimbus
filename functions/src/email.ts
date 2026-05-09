import { Resend } from 'resend';
import { IRoofSummary } from './solarApi';
import { ILineItems } from './lineItems';
import { IEstimate } from './estimate';

interface ISendEstimateEmailParams {
  to: string;
  address: string;
  summary: IRoofSummary;
  lineItems: ILineItems;
  estimate: IEstimate;
  resendApiKey: string;
}

export async function sendEstimateEmail({
  to,
  address,
  summary,
  lineItems: _lineItems,
  estimate,
  resendApiKey,
}: ISendEstimateEmailParams): Promise<{ id: string }> {
  const resend = new Resend(resendApiKey);

  const formatCurrency = (amount: number) => `$${Number(amount).toLocaleString()}`;
  const formatNum = (value: number) => Number(value).toLocaleString();

  const lineItemRows = estimate.lines.map(line => `
    <tr>
      <td style="padding:10px 16px;color:#374151;font-size:14px;border-bottom:1px solid #F1F5F9;">${line.label}</td>
      <td style="padding:10px 16px;text-align:right;color:#6B7280;font-size:13px;border-bottom:1px solid #F1F5F9;">${line.qty.toFixed(1)} ${line.unit}</td>
      <td style="padding:10px 16px;text-align:right;color:#6B7280;font-size:13px;border-bottom:1px solid #F1F5F9;">${formatCurrency(line.rate)}</td>
      <td style="padding:10px 16px;text-align:right;color:#111827;font-size:14px;font-weight:600;border-bottom:1px solid #F1F5F9;">${formatCurrency(line.total)}</td>
    </tr>`).join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Roof Estimate — ${address}</title>
</head>
<body style="margin:0;padding:0;background:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#F8FAFC;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:16px;border:1px solid #E2E8F0;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="background:#2D6CDF;padding:32px 40px;">
              <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#BFDBFE;">Roof Estimate</p>
              <h1 style="margin:0 0 4px;font-size:22px;font-weight:700;color:#FFFFFF;line-height:1.3;">${address}</h1>
            </td>
          </tr>

          <!-- Key metrics -->
          <tr>
            <td style="padding:0;border-bottom:1px solid #F1F5F9;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td width="33%" style="padding:28px 0 28px 40px;border-right:1px solid #F1F5F9;">
                    <p style="margin:0;font-size:34px;font-weight:700;color:#2D6CDF;font-family:Georgia,serif;">${formatNum(summary.totalAreaSqft)}</p>
                    <p style="margin:6px 0 0;font-size:11px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;">Square Feet</p>
                  </td>
                  <td width="33%" style="padding:28px 0 28px 24px;border-right:1px solid #F1F5F9;">
                    <p style="margin:0;font-size:34px;font-weight:700;color:#1E293B;font-family:Georgia,serif;">${summary.pitchRatio}</p>
                    <p style="margin:6px 0 0;font-size:11px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;">Avg Pitch</p>
                  </td>
                  <td width="34%" style="padding:28px 0 28px 24px;">
                    <p style="margin:0;font-size:34px;font-weight:700;color:#059669;font-family:Georgia,serif;">${formatCurrency(estimate.total)}</p>
                    <p style="margin:6px 0 0;font-size:11px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;">Total Est.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Line items -->
          <tr>
            <td style="padding:32px 40px 0;">
              <p style="margin:0 0 16px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#94A3B8;">Line Items</p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 40px;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <thead>
                  <tr style="border-bottom:2px solid #E2E8F0;">
                    <th style="padding:8px 16px 12px;text-align:left;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">Item</th>
                    <th style="padding:8px 16px 12px;text-align:right;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">Qty</th>
                    <th style="padding:8px 16px 12px;text-align:right;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">Rate</th>
                    <th style="padding:8px 16px 12px;text-align:right;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.08em;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${lineItemRows}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- Totals -->
          <tr>
            <td style="padding:0 40px 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:16px;border-top:2px solid #E2E8F0;">
                <tr>
                  <td style="padding:10px 16px;font-size:13px;color:#6B7280;">Subtotal</td>
                  <td style="padding:10px 16px;text-align:right;font-size:13px;color:#374151;font-weight:500;">${formatCurrency(estimate.subtotal)}</td>
                </tr>
                <tr>
                  <td style="padding:0 16px 10px;font-size:13px;color:#6B7280;">Tax (7%)</td>
                  <td style="padding:0 16px 10px;text-align:right;font-size:13px;color:#374151;font-weight:500;">${formatCurrency(estimate.tax)}</td>
                </tr>
                <tr style="border-top:2px solid #E2E8F0;">
                  <td style="padding:14px 16px;font-size:17px;font-weight:700;color:#111827;">Total Estimate</td>
                  <td style="padding:14px 16px;text-align:right;font-size:22px;font-weight:700;color:#2D6CDF;font-family:Georgia,serif;">${formatCurrency(estimate.total)}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#F8FAFC;border-top:1px solid #E2E8F0;padding:20px 40px;text-align:center;">
              <p style="margin:0;font-size:12px;color:#94A3B8;line-height:1.6;">
                Generated by <strong style="color:#475569;">SkyQuote by JobNimbus</strong><br>
                This is an automated estimate. Contact a licensed contractor for a binding quote.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `ROOF ESTIMATE
${address}

Total Area: ${formatNum(summary.totalAreaSqft)} sqft
Avg Pitch: ${summary.pitchRatio}
Total Estimate: ${formatCurrency(estimate.total)}

LINE ITEMS:
${estimate.lines.map(line => `${line.label}: ${line.qty.toFixed(1)} ${line.unit} x ${formatCurrency(line.rate)} = ${formatCurrency(line.total)}`).join('\n')}

Subtotal: ${formatCurrency(estimate.subtotal)}
Tax (7%): ${formatCurrency(estimate.tax)}
TOTAL: ${formatCurrency(estimate.total)}

Generated by SkyQuote by JobNimbus
This is an automated estimate. Contact a licensed contractor for a binding quote.`;

  return resend.emails.send({
    from: 'estimates@dev.juanlizarazo.com',
    to,
    subject: `Roof Estimate — ${address}`,
    html,
    text,
  }) as unknown as Promise<{ id: string }>;
}
