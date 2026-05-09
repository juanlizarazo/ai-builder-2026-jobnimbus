import { Resend } from 'resend';
import { ISendEstimateEmailParams } from './email.interfaces';

export { ISendEstimateEmailParams };

const MAPBOX_TOKEN = 'pk.eyJ1IjoianVhbi1saXphcmF6byIsImEiOiJjbW95MGhseXcwaHRrNTZwdWR2cWF4azdmIn0.6hPPJFNf9AY65QAbUs_5ow';

const getDirection = (az: number) => az >= 315 || az < 45 ? 'N' : az < 135 ? 'E' : az < 225 ? 'S' : 'W';
const getSegmentColor = (az: number) => az >= 315 || az < 45 ? '#3b82f6' : az < 135 ? '#f59e0b' : az < 225 ? '#ef4444' : '#10b981';
const getConfidenceColor = (q: string) => q === 'HIGH' ? '#10b981' : q === 'MEDIUM' ? '#f59e0b' : '#8b5cf6';
const getConfidenceLabel = (q: string) => q === 'HIGH' ? 'High' : q === 'MEDIUM' ? 'Medium' : 'Low';

export async function sendEstimateEmail({
  to,
  address,
  geo,
  summary,
  lineItems,
  estimate,
  resendApiKey,
}: ISendEstimateEmailParams): Promise<{ id: string }> {
  const resend = new Resend(resendApiKey);

  const fmt = (n: number) => `$${Number(n).toLocaleString()}`;
  const num = (n: number) => Number(n).toLocaleString();

  const confidenceColor = getConfidenceColor(summary.qualityUsed);
  const confidenceLabel = getConfidenceLabel(summary.qualityUsed);

  const satelliteRow = geo ? `
        <tr>
          <td style="padding:0;font-size:0;line-height:0;text-align:center;">
            <img
              src="https://api.mapbox.com/styles/v1/mapbox/satellite-v9/static/${geo.lng},${geo.lat},19.5,0/600x240@2x?access_token=${MAPBOX_TOKEN}"
              width="600"
              height="240"
              alt="Satellite view"
              style="display:block;margin:0 auto;width:100%;height:auto;border:none;max-width:600px;"
            />
          </td>
        </tr>` : '';

  const segmentChips = summary.segments.map(seg => {
    const dir = getDirection(seg.azimuthDeg);
    const color = getSegmentColor(seg.azimuthDeg);
    return `<td style="padding:0 4px 6px 0;">
      <span style="display:inline-block;padding:4px 10px;border-radius:20px;font-size:11px;font-weight:600;color:#FFFFFF;background:${color};white-space:nowrap;">${dir} &middot; ${num(seg.areaSqft)} ft&sup2; &middot; ${seg.pitchDeg}&deg;</span>
    </td>`;
  }).join('');

  const lineItemRows = estimate.lines.map((line, i) => `
        <tr style="background:${i % 2 === 0 ? '#FFFFFF' : '#F8FAFC'};">
          <td style="padding:10px 16px 10px 0;color:#374151;font-size:13px;font-weight:500;border-bottom:1px solid #F1F5F9;">${line.label}</td>
          <td class="line-item-hide" style="padding:10px 8px;text-align:right;color:#94A3B8;font-size:12px;border-bottom:1px solid #F1F5F9;">${line.qty.toFixed(1)} ${line.unit}</td>
          <td class="line-item-hide" style="padding:10px 8px;text-align:right;color:#94A3B8;font-size:12px;border-bottom:1px solid #F1F5F9;">${fmt(line.rate)}</td>
          <td style="padding:10px 0 10px 8px;text-align:right;color:#0F172A;font-size:13px;font-weight:700;border-bottom:1px solid #F1F5F9;white-space:nowrap;">${fmt(line.total)}</td>
        </tr>`).join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="format-detection" content="telephone=no,date=no,address=no,email=no,url=no">
  <title>Roof Estimate &mdash; ${address}</title>
  <style>
    /* Gmail auto-detects addresses and wraps them in <a> tags — force white */
    a[x-apple-data-detectors] {
      color: inherit !important;
      text-decoration: inherit !important;
    }
    .header-h1 a {
      color: #ffffff !important;
      text-decoration: none !important;
    }
    @media only screen and (max-width: 620px) {
      .email-container {
        width: 100% !important;
        max-width: 100% !important;
      }
      .email-outer-td {
        padding: 0 8px !important;
      }
      .header-td {
        padding: 20px 20px 18px !important;
      }
      .header-h1 {
        font-size: 17px !important;
      }
      .stat-cell {
        display: block !important;
        width: 100% !important;
        border-right: none !important;
        border-bottom: 1px solid #F1F5F9 !important;
        box-sizing: border-box !important;
      }
      .stat-value {
        font-size: 22px !important;
      }
      .card-td {
        padding: 14px 16px !important;
      }
      .card-header-td {
        padding: 14px 16px !important;
      }
      .lf-cell {
        display: block !important;
        width: 50% !important;
        float: left !important;
        -webkit-box-sizing: border-box !important;
        box-sizing: border-box !important;
      }
      .lf-td {
        padding: 14px 16px !important;
      }
      .line-item-hide {
        display: none !important;
      }
      .segments-td {
        padding: 14px 16px !important;
      }
      .footer-td {
        padding: 18px 16px !important;
      }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#EEF2F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#EEF2F7;padding:32px 0;">
    <tr>
      <td class="email-outer-td" align="center" style="padding:0 12px;">
        <table class="email-container" width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;">

          <!-- HEADER -->
          <tr>
            <td class="header-td" style="background:#394667;border-radius:16px 16px 0 0;padding:22px 32px 20px;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td>
                    <div>
                      <p style="margin:0 0 4px;font-size:9px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.5);">Roof Estimate</p>
                      <h1 class="header-h1" style="margin:0;font-size:20px;font-weight:700;color:#FFFFFF;line-height:1.35;"><span style="color:#FFFFFF;text-decoration:none;">${address}</span></h1>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- SATELLITE MAP -->
          ${satelliteRow}

          <!-- STATS BAR (2x2 grid — works in Gmail without CSS) -->
          <tr>
            <td style="background:#FFFFFF;border-left:1px solid #E2E8F0;border-right:1px solid #E2E8F0;${geo ? '' : 'border-top:1px solid #E2E8F0;'}border-bottom:1px solid #E2E8F0;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td width="50%" style="padding:22px 16px;border-right:1px solid #F1F5F9;border-bottom:1px solid #F1F5F9;text-align:center;">
                    <div style="font-size:28px;font-weight:700;color:#394667;font-family:Georgia,serif;line-height:1;">${num(summary.totalAreaSqft)}</div>
                    <div style="font-size:10px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.12em;margin-top:6px;font-weight:700;">Sq Feet</div>
                  </td>
                  <td width="50%" style="padding:22px 16px;border-bottom:1px solid #F1F5F9;text-align:center;">
                    <div style="font-size:28px;font-weight:700;color:#059669;font-family:Georgia,serif;line-height:1;">${fmt(estimate.total)}</div>
                    <div style="font-size:10px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.12em;margin-top:6px;font-weight:700;">Est. Total</div>
                  </td>
                </tr>
                <tr>
                  <td width="50%" style="padding:22px 16px;border-right:1px solid #F1F5F9;text-align:center;">
                    <div style="font-size:28px;font-weight:700;color:#1E293B;font-family:Georgia,serif;line-height:1;">${summary.pitchRatio}</div>
                    <div style="font-size:10px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.12em;margin-top:6px;font-weight:700;">Avg Pitch</div>
                  </td>
                  <td width="50%" style="padding:22px 16px;text-align:center;">
                    <div style="font-size:28px;font-weight:700;color:${confidenceColor};font-family:Georgia,serif;line-height:1;">${confidenceLabel}</div>
                    <div style="font-size:10px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.12em;margin-top:6px;font-weight:700;">Confidence</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- SPACER -->
          <tr><td style="height:10px;background:#EEF2F7;"></td></tr>

          <!-- ESTIMATE BREAKDOWN CARD -->
          <tr>
            <td style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">

                <!-- Card header -->
                <tr>
                  <td class="card-header-td" style="padding:16px 24px;border-bottom:1px solid #F8FAFC;">
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                      <tr>
                        <td><span style="font-size:13px;font-weight:700;color:#334155;letter-spacing:-0.2px;">Estimate Breakdown</span></td>
                        <td style="text-align:right;">
                          <span style="display:inline-block;padding:3px 8px;border-radius:6px;background:#FFFBEB;border:1px solid #FCD34D;font-size:10px;font-weight:700;color:#92400E;margin-left:6px;">12% waste</span>
                          <span style="display:inline-block;padding:3px 8px;border-radius:6px;background:#F1F5F9;border:1px solid #CBD5E1;font-size:10px;font-weight:700;color:#475569;margin-left:4px;">7% tax</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Line items table -->
                <tr>
                  <td class="card-td" style="padding:8px 24px 0;">
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                      <thead>
                        <tr>
                          <th style="padding:0 0 10px;text-align:left;font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;border-bottom:2px solid #E2E8F0;">Item</th>
                          <th class="line-item-hide" style="padding:0 8px 10px;text-align:right;font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;border-bottom:2px solid #E2E8F0;">Qty</th>
                          <th class="line-item-hide" style="padding:0 8px 10px;text-align:right;font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;border-bottom:2px solid #E2E8F0;">Rate</th>
                          <th style="padding:0 0 10px;text-align:right;font-size:10px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;border-bottom:2px solid #E2E8F0;">Total</th>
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
                  <td class="card-td" style="padding:0 24px 20px;">
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:4px;border-top:2px solid #E2E8F0;">
                      <tr>
                        <td style="padding:10px 0 4px;font-size:13px;color:#64748B;">Subtotal</td>
                        <td style="padding:10px 0 4px;text-align:right;font-size:13px;color:#374151;font-weight:600;">${fmt(estimate.subtotal)}</td>
                      </tr>
                      <tr>
                        <td style="padding:0 0 10px;font-size:13px;color:#64748B;">Tax (7%)</td>
                        <td style="padding:0 0 10px;text-align:right;font-size:13px;color:#374151;font-weight:600;">${fmt(estimate.tax)}</td>
                      </tr>
                      <tr style="border-top:2px solid #E2E8F0;">
                        <td style="padding:14px 0 2px;font-size:15px;font-weight:700;color:#0F172A;border-top:2px solid #E2E8F0;">Total Estimate</td>
                        <td style="padding:14px 0 2px;text-align:right;font-size:24px;font-weight:700;color:#394667;font-family:Georgia,serif;line-height:1;border-top:2px solid #E2E8F0;">${fmt(estimate.total)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>

              </table>
            </td>
          </tr>

          <!-- SPACER -->
          <tr><td style="height:10px;background:#EEF2F7;"></td></tr>

          <!-- LINEAR FOOTAGE CARD -->
          <tr>
            <td style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td class="card-header-td" style="padding:16px 24px 12px;border-bottom:1px solid #F8FAFC;">
                    <span style="font-size:13px;font-weight:700;color:#334155;letter-spacing:-0.2px;">Linear Footage</span>
                    <span style="font-size:11px;color:#94A3B8;margin-left:8px;">(estimated)</span>
                  </td>
                </tr>
                <tr>
                  <td class="lf-td" style="padding:16px 16px;">
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                      <tr>
                        <td width="50%" style="padding:0 4px 8px 0;">
                          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:16px 10px;text-align:center;">
                            <div style="font-size:20px;font-weight:700;color:#334155;line-height:1;">${lineItems.eaves}</div>
                            <div style="font-size:9px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;margin-top:5px;font-weight:700;">Eaves</div>
                          </div>
                        </td>
                        <td width="50%" style="padding:0 0 8px 4px;">
                          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:16px 10px;text-align:center;">
                            <div style="font-size:20px;font-weight:700;color:#334155;line-height:1;">${lineItems.rakes}</div>
                            <div style="font-size:9px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;margin-top:5px;font-weight:700;">Rakes</div>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td width="50%" style="padding:0 4px 0 0;">
                          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:16px 10px;text-align:center;">
                            <div style="font-size:20px;font-weight:700;color:#334155;line-height:1;">${lineItems.ridge}</div>
                            <div style="font-size:9px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;margin-top:5px;font-weight:700;">Ridge</div>
                          </div>
                        </td>
                        <td width="50%" style="padding:0 0 0 4px;">
                          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:16px 10px;text-align:center;">
                            <div style="font-size:20px;font-weight:700;color:#334155;line-height:1;">${lineItems.valley}</div>
                            <div style="font-size:9px;color:#94A3B8;text-transform:uppercase;letter-spacing:0.1em;margin-top:5px;font-weight:700;">Valley</div>
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- SPACER -->
          <tr><td style="height:10px;background:#EEF2F7;"></td></tr>

          <!-- ROOF SEGMENTS CARD -->
          <tr>
            <td style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td class="card-header-td" style="padding:16px 24px 12px;border-bottom:1px solid #F8FAFC;">
                    <span style="font-size:13px;font-weight:700;color:#334155;letter-spacing:-0.2px;">Roof Segments</span>
                    <span style="font-size:11px;color:#94A3B8;margin-left:8px;">${summary.segments.length} detected</span>
                  </td>
                </tr>
                <tr>
                  <td class="segments-td" style="padding:16px 24px;">
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                      <tr style="vertical-align:top;">
                        ${segmentChips}
                      </tr>
                    </table>
                    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:12px;border-top:1px solid #F1F5F9;padding-top:12px;">
                      ${summary.segments.map(seg => {
                        const dir = getDirection(seg.azimuthDeg);
                        const color = getSegmentColor(seg.azimuthDeg);
                        return `<tr>
                          <td style="padding:6px 0;border-bottom:1px solid #F8FAFC;">
                            <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                              <tr>
                                <td width="10" style="vertical-align:middle;">
                                  <div style="width:8px;height:8px;border-radius:50%;background:${color};"></div>
                                </td>
                                <td style="padding-left:10px;vertical-align:middle;">
                                  <span style="font-size:13px;font-weight:600;color:#334155;">${dir}-facing</span>
                                  <span style="font-size:11px;color:#94A3B8;margin-left:6px;">${seg.pitchDeg}&deg; pitch</span>
                                </td>
                                <td style="text-align:right;vertical-align:middle;">
                                  <span style="font-size:13px;font-weight:700;color:#0F172A;">${num(seg.areaSqft)}</span>
                                  <span style="font-size:11px;color:#94A3B8;margin-left:3px;">ft&sup2;</span>
                                </td>
                              </tr>
                            </table>
                          </td>
                        </tr>`;
                      }).join('')}
                      <tr>
                        <td style="padding-top:12px;">
                          <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                            <tr>
                              <td style="font-size:12px;color:#94A3B8;">Ground footprint</td>
                              <td style="text-align:right;font-size:12px;font-weight:600;color:#475569;">${num(summary.totalGroundSqft)} ft&sup2;</td>
                            </tr>
                            <tr>
                              <td style="font-size:12px;color:#94A3B8;padding-top:4px;">Total roof area</td>
                              <td style="text-align:right;font-size:12px;font-weight:700;color:#394667;padding-top:4px;">${num(summary.totalAreaSqft)} ft&sup2;</td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- SPACER -->
          <tr><td style="height:10px;background:#EEF2F7;"></td></tr>

          <!-- FOOTER -->
          <tr>
            <td class="footer-td" style="background:#394667;border-radius:12px;padding:28px 24px;text-align:center;">
              <p style="margin:0 0 4px;font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.4);">Powered by</p>
              <p style="margin:0 0 16px;font-size:20px;font-weight:700;color:#FFFFFF;letter-spacing:-0.3px;">SkyQuote <span style="color:rgba(255,255,255,0.45);font-weight:400;">by</span> JobNimbus</p>
              <p style="margin:0;font-size:11px;color:rgba(255,255,255,0.45);line-height:1.7;">
                This is an automated estimate generated from aerial imagery.<br>Contact a licensed contractor for a binding quote.
              </p>
            </td>
          </tr>

          <!-- BOTTOM SPACER -->
          <tr><td style="height:24px;background:#EEF2F7;"></td></tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = `ROOF ESTIMATE — ${address}

Square Feet: ${num(summary.totalAreaSqft)}
Avg Pitch: ${summary.pitchRatio}
Confidence: ${confidenceLabel}
Total Estimate: ${fmt(estimate.total)}

LINE ITEMS:
${estimate.lines.map(line => `  ${line.label}: ${line.qty.toFixed(1)} ${line.unit} x ${fmt(line.rate)} = ${fmt(line.total)}`).join('\n')}

Subtotal: ${fmt(estimate.subtotal)}
Tax (7%): ${fmt(estimate.tax)}
TOTAL: ${fmt(estimate.total)}

LINEAR FOOTAGE:
  Eaves: ${lineItems.eaves} lf
  Rakes: ${lineItems.rakes} lf
  Ridge: ${lineItems.ridge} lf
  Valley: ${lineItems.valley} lf

ROOF SEGMENTS (${summary.segments.length} detected):
${summary.segments.map(seg => `  ${getDirection(seg.azimuthDeg)}-facing: ${num(seg.areaSqft)} ft² at ${seg.pitchDeg}° pitch`).join('\n')}

Ground footprint: ${num(summary.totalGroundSqft)} ft²
Total roof area: ${num(summary.totalAreaSqft)} ft²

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
