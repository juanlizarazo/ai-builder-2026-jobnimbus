import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface MeasureResponse {
  address: string;
  geo: { lat: number; lng: number; formattedAddress: string };
  summary: {
    totalAreaSqft: number;
    avgPitchDeg: number;
    pitchRatio: string;
    qualityUsed: string;
    segments: Array<{
      areaSqft: number;
      pitchDeg: number;
      azimuthDeg: number;
      center: { latitude: number; longitude: number };
      boundingBox: { sw: { latitude: number; longitude: number }; ne: { latitude: number; longitude: number } };
    }>;
  };
  lineItems: { eaves: number; rakes: number; ridge: number; valley: number };
  estimate: {
    lines: Array<{ label: string; qty: number; unit: string; rate: number; total: number }>;
    subtotal: number;
    tax: number;
    total: number;
  };
  elapsed: string;
  fallback?: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  address = '';
  emailTo = '';
  mapError = false;

  loading = signal(false);
  error = signal('');
  result = signal<MeasureResponse | null>(null);
  showEmailInput = signal(false);
  sendingEmail = signal(false);
  emailSent = signal(false);
  emailError = signal('');
  animatedSqft = signal(0);
  animatedTotal = signal(0);

  constructor(private http: HttpClient) {}

  measure() {
    if (!this.address.trim() || this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    this.result.set(null);

    this.http.post<MeasureResponse>('/api/measure', { address: this.address }).subscribe({
      next: (data) => {
        this.loading.set(false);
        this.result.set(data);
        this.animateCounters(data);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.error || 'Failed to measure roof. Please try again.');
      }
    });
  }

  animateCounters(data: MeasureResponse) {
    const duration = 1200;
    const start = performance.now();
    const targetSqft = data.summary.totalAreaSqft;
    const targetTotal = data.estimate.total;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      this.animatedSqft.set(Math.round(ease * targetSqft));
      this.animatedTotal.set(Math.round(ease * targetTotal));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  reset() {
    this.result.set(null);
    this.error.set('');
    this.showEmailInput.set(false);
    this.emailSent.set(false);
    this.emailError.set('');
    this.animatedSqft.set(0);
    this.animatedTotal.set(0);
  }

  sendEmail() {
    if (!this.emailTo.trim() || this.sendingEmail()) return;
    const r = this.result()!;
    this.sendingEmail.set(true);
    this.emailError.set('');
    this.emailSent.set(false);

    this.http.post('/api/email', {
      to: this.emailTo,
      address: r.address,
      summary: r.summary,
      lineItems: r.lineItems,
      estimate: r.estimate,
    }).subscribe({
      next: () => {
        this.sendingEmail.set(false);
        this.emailSent.set(true);
      },
      error: (err) => {
        this.sendingEmail.set(false);
        this.emailError.set(err.error?.error || 'Failed to send email.');
      }
    });
  }

  getStaticMapUrl(): string {
    const r = this.result()!;
    const { lat, lng } = r.geo;
    const key = 'AIzaSyCP6LNhD8psxyGpKST2ag4Eswfea_8I__Y';
    return `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=20&size=640x640&scale=2&maptype=satellite&key=${key}`;
  }

  getSegmentColor(azimuthDeg: number): string {
    if (azimuthDeg >= 315 || azimuthDeg < 45) return '#3b82f6';
    if (azimuthDeg >= 45 && azimuthDeg < 135) return '#f59e0b';
    if (azimuthDeg >= 135 && azimuthDeg < 225) return '#ef4444';
    return '#10b981';
  }

  getDirection(azimuthDeg: number): string {
    if (azimuthDeg >= 315 || azimuthDeg < 45) return 'N';
    if (azimuthDeg >= 45 && azimuthDeg < 135) return 'E';
    if (azimuthDeg >= 135 && azimuthDeg < 225) return 'S';
    return 'W';
  }

  getBadgeClass(quality: string): string {
    if (quality === 'HIGH') return 'border-emerald-700 text-emerald-400';
    if (quality === 'MEDIUM') return 'border-amber-700 text-amber-400';
    if (quality === 'VISION_FALLBACK') return 'border-purple-700 text-purple-400';
    return 'border-zinc-700 text-zinc-400';
  }

  getLinearItems() {
    const li = this.result()!.lineItems;
    return [
      { label: 'Eaves', value: li.eaves },
      { label: 'Rakes', value: li.rakes },
      { label: 'Ridge', value: li.ridge },
      { label: 'Valley', value: li.valley },
    ];
  }
}
